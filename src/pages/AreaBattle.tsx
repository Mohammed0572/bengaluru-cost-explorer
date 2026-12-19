import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeftRight, Loader2, MapPin } from "lucide-react";
import type { CostItem } from "@/lib/mock-data";
import { useCostData } from "@/hooks/use-cost-data";
import { latestCostSnapshots } from "@/lib/affordability";
import { formatInr, neighborhoods, meanPrice, priceUnit } from "@/lib/prices";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type ComparisonRow = {
  key: string;
  category: string;
  unit: string;
  firstPrice: number | null;
  secondPrice: number | null;
  firstRange: string | null;
  secondRange: string | null;
  firstSample: number | null;
  secondSample: number | null;
  firstCount: number;
  secondCount: number;
};

type LeaderboardSort = "bhk2" | "bhk1" | "bhk3" | "records";

const summaryFor = (items: CostItem[], area: string, category: string, unit: string) => {
  const matching = items.filter((item) => item.area === area && item.category === category && priceUnit(item.unit) === unit);
  const minValues = matching.map((m) => m.min_price).filter((v): v is number => v != null && v > 0);
  const maxValues = matching.map((m) => m.max_price).filter((v): v is number => v != null && v > 0);
  const samples = matching.map((m) => m.sample_size).filter((v): v is number => v != null && v > 0);
  const range = minValues.length && maxValues.length && Math.min(...minValues) !== Math.max(...maxValues)
    ? `${formatInr(Math.min(...minValues))}–${formatInr(Math.max(...maxValues))}`
    : null;
  return {
    price: meanPrice(matching),
    count: matching.length,
    range,
    sample: samples.length ? samples.reduce((sum, n) => sum + n, 0) : null,
  };
};

const housingRentFor = (items: CostItem[], area: string, key: string): number | null => {
  const matches = items.filter(
    (item) =>
      item.area === area &&
      item.category === "Housing" &&
      priceUnit(item.unit) === "month" &&
      item.item.toLowerCase().replace(/\s+/g, "").replace(/rent$/, "") === key,
  );
  if (matches.length === 0) return null;
  return matches.reduce((sum, m) => sum + Number(m.median_price ?? m.avg_price), 0) / matches.length;
};

export default function AreaBattle() {
  const { items: rawItems, sample, loading } = useCostData();
  const data = useMemo(() => latestCostSnapshots(rawItems), [rawItems]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [leaderboardSort, setLeaderboardSort] = useState<LeaderboardSort>("bhk2");

  const first = searchParams.get("a") ?? "";
  const second = searchParams.get("b") ?? "";
  const areas = neighborhoods(data);
  const ranked = useMemo(() => {
    const counts = new Map<string, number>();
    data.forEach(({ area }) => {
      if (area && area !== "All Areas") counts.set(area, (counts.get(area) ?? 0) + 1);
    });
    return [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!);
  }, [data]);

  const area1 = areas.includes(first) ? first : ranked.find((area) => area !== second) ?? "";
  const area2 = areas.includes(second) ? second : ranked.find((area) => area !== area1) ?? "";

  const setAreas = (nextA: string, nextB: string) => {
    const next = new URLSearchParams(searchParams);
    if (nextA) next.set("a", nextA); else next.delete("a");
    if (nextB) next.set("b", nextB); else next.delete("b");
    setSearchParams(next, { replace: true });
  };

  const rows = useMemo<ComparisonRow[]>(() => {
    if (!area1 || !area2) return [];
    const pairs = new Map<string, { category: string; unit: string }>();
    data.filter((item) => item.area === area1 || item.area === area2).forEach((item) => {
      const unit = priceUnit(item.unit);
      const key = `${item.category}\u0000${unit}`;
      pairs.set(key, { category: item.category, unit });
    });
    return [...pairs.entries()]
      .map(([key, pair]) => {
        const firstStats = summaryFor(data, area1, pair.category, pair.unit);
        const secondStats = summaryFor(data, area2, pair.category, pair.unit);
        return {
          key,
          ...pair,
          firstPrice: firstStats.price,
          secondPrice: secondStats.price,
          firstRange: firstStats.range,
          secondRange: secondStats.range,
          firstSample: firstStats.sample,
          secondSample: secondStats.sample,
          firstCount: firstStats.count,
          secondCount: secondStats.count,
        };
      })
      .sort((a, b) => a.category.localeCompare(b.category) || a.unit.localeCompare(b.unit));
  }, [area1, area2, data]);

  const leaderboard = useMemo(() => {
    const items = areas.map((area) => ({
      area,
      records: data.filter((d) => d.area === area).length,
      bhk1: housingRentFor(data, area, "1bhk"),
      bhk2: housingRentFor(data, area, "2bhk"),
      bhk3: housingRentFor(data, area, "3bhk"),
    }));
    return items.sort((a, b) => {
      if (leaderboardSort === "records") return b.records - a.records || a.area.localeCompare(b.area);
      const av = a[leaderboardSort] ?? Number.MAX_SAFE_INTEGER;
      const bv = b[leaderboardSort] ?? Number.MAX_SAFE_INTEGER;
      return av - bv || a.area.localeCompare(b.area);
    });
  }, [areas, data, leaderboardSort]);

  const firstCount = data.filter((item) => item.area === area1).length;
  const secondCount = data.filter((item) => item.area === area2).length;
  const comparableCount = rows.filter((row) => row.firstPrice !== null && row.secondPrice !== null).length;

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading neighborhood data</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      <header>
        <p className="text-sm font-medium text-primary">Neighborhood comparison{sample && " · Sample prices"}</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight">Compare Bengaluru neighborhoods</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Compare latest recorded prices by category and unit, or browse the citywide rent leaderboard below.
        </p>
      </header>

      {areas.length < 2 ? (
        <section className="rounded-xl border bg-card p-8 text-center">
          <MapPin className="mx-auto h-7 w-7 text-primary" />
          <h2 className="mt-3 text-lg font-medium">More neighborhood data is needed</h2>
          <p className="mt-2 text-sm text-muted-foreground">Add cost records for at least two neighborhoods to compare them.</p>
        </section>
      ) : (
        <>
          <section className="grid items-end gap-4 rounded-xl border bg-card p-5 sm:grid-cols-[1fr_auto_1fr]">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground" htmlFor="area-one">First neighborhood</label>
              <Select value={area1} onValueChange={(next) => setAreas(next, area2)}>
                <SelectTrigger id="area-one" className="h-11 text-base"><SelectValue placeholder="Choose an area" /></SelectTrigger>
                <SelectContent>{areas.map((area) => <SelectItem key={area} value={area} disabled={area === area2}>{area}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              aria-label="Swap neighborhoods"
              onClick={() => setAreas(area2, area1)}
              className="h-11 w-11 rounded-md p-0"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </Button>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground" htmlFor="area-two">Second neighborhood</label>
              <Select value={area2} onValueChange={(next) => setAreas(area1, next)}>
                <SelectTrigger id="area-two" className="h-11 text-base"><SelectValue placeholder="Choose an area" /></SelectTrigger>
                <SelectContent>{areas.map((area) => <SelectItem key={area} value={area} disabled={area === area1}>{area}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </section>

          {area1 && area2 && (
            <div className="space-y-5">
              <section className="grid gap-3 sm:grid-cols-2">
                {[{ name: area1, count: firstCount }, { name: area2, count: secondCount }].map(({ name, count }) => (
                  <div key={name} className="rounded-xl border bg-card p-5">
                    <p className="text-sm text-muted-foreground">Latest price records in</p>
                    <h2 className="mt-1 text-xl font-medium">{name}</h2>
                    <p className="mt-3 text-sm tabular-nums">{count} {count === 1 ? "record" : "records"}</p>
                  </div>
                ))}
              </section>

              <section className="overflow-hidden rounded-xl border bg-card">
                <div className="flex flex-col gap-1 border-b p-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-lg font-medium">Price comparison</h2>
                    <p className="text-sm text-muted-foreground">Latest snapshot prices for each category and unit</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{comparableCount} comparable {comparableCount === 1 ? "group" : "groups"}</p>
                </div>
                <div className="divide-y">
                  {rows.map((row) => {
                    const max = Math.max(row.firstPrice ?? 0, row.secondPrice ?? 0, 1);
                    return (
                      <article key={row.key} className="grid gap-4 p-5 lg:grid-cols-[minmax(124px,0.7fr)_1fr_1fr] lg:items-center">
                        <div>
                          <h3 className="font-medium">{row.category}</h3>
                          <p className="text-xs text-muted-foreground">per {row.unit || "unit"}</p>
                        </div>
                        {[
                          { area: area1, price: row.firstPrice, count: row.firstCount, range: row.firstRange, sample: row.firstSample },
                          { area: area2, price: row.secondPrice, count: row.secondCount, range: row.secondRange, sample: row.secondSample },
                        ].map(({ area, price, count, range, sample: n }) => (
                          <div key={area} className="space-y-2">
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="truncate text-xs text-muted-foreground">{area}</span>
                              <span className="shrink-0 text-sm font-medium tabular-nums">{price === null ? "No data" : formatInr(price)}</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-sm bg-muted">
                              <div className={area === area1 ? "h-full bg-primary" : "h-full bg-muted-foreground"} style={{ width: price === null ? "0%" : `${(price / max) * 100}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {[
                                `${count} ${count === 1 ? "record" : "records"}`,
                                range && `range ${range}`,
                                n != null && `n=${n}`,
                              ].filter(Boolean).join(" · ")}
                            </p>
                          </div>
                        ))}
                      </article>
                    );
                  })}
                  {rows.length === 0 && (
                    <p className="p-8 text-center text-sm text-muted-foreground">No cost records are available for these neighborhoods yet.</p>
                  )}
                </div>
              </section>

              <section className="overflow-hidden rounded-xl border bg-card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
                  <div>
                    <h2 className="text-lg font-medium">All neighborhoods leaderboard</h2>
                    <p className="text-sm text-muted-foreground">Latest monthly rent averages across {leaderboard.length} neighborhoods</p>
                  </div>
                  <Select value={leaderboardSort} onValueChange={(v) => setLeaderboardSort(v as LeaderboardSort)}>
                    <SelectTrigger aria-label="Sort leaderboard" className="w-44"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bhk1">Lowest 1BHK</SelectItem>
                      <SelectItem value="bhk2">Lowest 2BHK</SelectItem>
                      <SelectItem value="bhk3">Lowest 3BHK</SelectItem>
                      <SelectItem value="records">Most records</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">Neighborhood</th>
                        <th className="px-4 py-3 text-right font-medium">1BHK</th>
                        <th className="px-4 py-3 text-right font-medium">2BHK</th>
                        <th className="px-4 py-3 text-right font-medium">3BHK</th>
                        <th className="px-4 py-3 text-right font-medium">Records</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {leaderboard.map((row) => (
                        <tr key={row.area} className="hover:bg-muted/30">
                          <td className="px-4 py-2.5 font-medium">
                            <button
                              type="button"
                              className="text-left underline-offset-4 hover:underline"
                              onClick={() => setAreas(row.area, area2 === row.area ? area1 : area2)}
                            >
                              {row.area}
                            </button>
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{row.bhk1 != null ? formatInr(row.bhk1) : "—"}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{row.bhk2 != null ? formatInr(row.bhk2) : "—"}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{row.bhk3 != null ? formatInr(row.bhk3) : "—"}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">{row.records}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              <p className="text-xs text-muted-foreground">Each comparison row uses its own scale. “No data” means no price was recorded for that group.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
