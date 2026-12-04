import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Loader2, MapPin } from "lucide-react";
import { fetchCostData, type CostItem } from "@/lib/mock-data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type ComparisonRow = {
  key: string;
  category: string;
  unit: string;
  firstPrice: number | null;
  secondPrice: number | null;
  firstCount: number;
  secondCount: number;
};

const formatInr = (value: number | null) =>
  value === null ? "No data" : `₹${Math.round(value).toLocaleString("en-IN")}`;

const averageFor = (items: CostItem[], area: string, category: string, unit: string) => {
  const matching = items.filter((item) => item.area === area && item.category === category && item.unit === unit);
  return matching.length
    ? { price: matching.reduce((sum, item) => sum + Number(item.avg_price || 0), 0) / matching.length, count: matching.length }
    : { price: null, count: 0 };
};

export default function AreaBattle() {
  const [data, setData] = useState<CostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [area1, setArea1] = useState("");
  const [area2, setArea2] = useState("");

  useEffect(() => {
    let active = true;
    fetchCostData()
      .then((fetched) => {
        if (!active) return;
        setData(fetched);
        const counts = new Map<string, number>();
        fetched.filter((item) => item.area !== "All Areas").forEach((item) => {
          counts.set(item.area, (counts.get(item.area) ?? 0) + 1);
        });
        const areas = [...counts.keys()];
        const ranked = [...areas].sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0));
        if (ranked.length >= 2) {
          setArea1(ranked[0]);
          setArea2(ranked[1]);
        } else if (ranked.length === 1) {
          setArea1(ranked[0]);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const areas = useMemo(
    () => [...new Set(data.map((item) => item.area))].filter((area) => area !== "All Areas").sort(),
    [data],
  );

  const rows = useMemo<ComparisonRow[]>(() => {
    if (!area1 || !area2) return [];
    const pairs = new Map<string, { category: string; unit: string }>();
    data.filter((item) => item.area === area1 || item.area === area2).forEach((item) => {
      const key = `${item.category}\u0000${item.unit}`;
      pairs.set(key, { category: item.category, unit: item.unit });
    });
    return [...pairs.entries()].map(([key, pair]) => {
      const first = averageFor(data, area1, pair.category, pair.unit);
      const second = averageFor(data, area2, pair.category, pair.unit);
      return {
        key,
        ...pair,
        firstPrice: first.price,
        secondPrice: second.price,
        firstCount: first.count,
        secondCount: second.count,
      };
    }).sort((a, b) => a.category.localeCompare(b.category) || a.unit.localeCompare(b.unit));
  }, [area1, area2, data]);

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
        <p className="text-sm font-medium text-primary">Neighborhood comparison</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight">Compare Bengaluru neighborhoods</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Compare recorded prices by category and unit. We show missing data clearly instead of estimating it.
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
          <section className="grid items-end gap-4 rounded-xl border bg-card p-5 md:grid-cols-[1fr_auto_1fr]">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground" htmlFor="area-one">First neighborhood</label>
              <Select value={area1} onValueChange={setArea1}>
                <SelectTrigger id="area-one" className="h-11 text-base"><SelectValue placeholder="Choose an area" /></SelectTrigger>
                <SelectContent>{areas.map((area) => <SelectItem key={area} value={area} disabled={area === area2}>{area}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              aria-label="Swap neighborhoods"
              onClick={() => { setArea1(area2); setArea2(area1); }}
              className="h-11 w-11 rounded-md p-0"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </Button>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground" htmlFor="area-two">Second neighborhood</label>
              <Select value={area2} onValueChange={setArea2}>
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
                    <p className="text-sm text-muted-foreground">Recorded prices in</p>
                    <h2 className="mt-1 text-xl font-medium">{name}</h2>
                    <p className="mt-3 text-sm tabular-nums">{count} {count === 1 ? "record" : "records"}</p>
                  </div>
                ))}
              </section>

              <section className="overflow-hidden rounded-xl border bg-card">
                <div className="flex flex-col gap-1 border-b p-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-lg font-medium">Price comparison</h2>
                    <p className="text-sm text-muted-foreground">Average contributed price for each category and unit</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{comparableCount} comparable {comparableCount === 1 ? "group" : "groups"}</p>
                </div>
                <div className="divide-y">
                  {rows.map((row) => {
                    const max = Math.max(row.firstPrice ?? 0, row.secondPrice ?? 0, 1);
                    return (
                      <article key={row.key} className="grid gap-4 p-5 md:grid-cols-[minmax(110px,0.7fr)_1fr_1fr] md:items-center">
                        <div>
                          <h3 className="font-medium">{row.category}</h3>
                          <p className="text-xs text-muted-foreground">per {row.unit || "unit"}</p>
                        </div>
                        {[{ area: area1, price: row.firstPrice, count: row.firstCount }, { area: area2, price: row.secondPrice, count: row.secondCount }].map(({ area, price, count }) => (
                          <div key={area} className="space-y-2">
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="truncate text-xs text-muted-foreground">{area}</span>
                              <span className="shrink-0 text-sm font-medium tabular-nums">{formatInr(price)}</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                              <div className="h-full rounded-full bg-primary" style={{ width: price === null ? "0%" : `${Math.max(4, (price / max) * 100)}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground">{count} {count === 1 ? "record" : "records"}</p>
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
              <p className="text-xs text-muted-foreground">Prices are grouped by unit. Neighborhoods with no recorded price for a group are marked “No data.”</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
