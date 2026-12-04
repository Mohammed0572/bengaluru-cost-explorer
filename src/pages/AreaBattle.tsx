import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Loader2, Swords, Trophy } from "lucide-react";
import { fetchCostData, CostItem } from "@/lib/mock-data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const CATEGORIES = ["Housing", "Food", "Transportation", "Utilities", "Entertainment", "Healthcare", "Education", "Fitness & Lifestyle"];
const formatInr = (value: number) => (value > 0 ? `₹${Math.round(value).toLocaleString("en-IN")}` : "No data");

export default function AreaBattle() {
  const [data, setData] = useState<CostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [area1, setArea1] = useState("");
  const [area2, setArea2] = useState("");
  const [comparisonActive, setComparisonActive] = useState(false);

  useEffect(() => {
    fetchCostData().then((fetched) => {
      setData(fetched);
      const areas = [...new Set(fetched.map((item) => item.area))].filter((area) => area !== "All Areas");
      if (areas.length >= 2) {
        setArea1(areas[0]);
        setArea2(areas[1]);
        setComparisonActive(true);
      }
      setLoading(false);
    });
  }, []);

  const areas = useMemo(() => [...new Set(data.map((item) => item.area))].filter((area) => area !== "All Areas"), [data]);

  const comparison = useMemo(() => {
    if (!comparisonActive || !area1 || !area2) return null;

    let area1Wins = 0;
    let area2Wins = 0;
    const results = CATEGORIES.map((category) => {
      const average = (area: string) => {
        const items = data.filter((item) => (item.area === area || item.area === "All Areas") && item.category === category);
        return items.length ? items.reduce((sum, item) => sum + item.avg_price, 0) / items.length : 0;
      };
      const area1Average = average(area1);
      const area2Average = average(area2);
      const winner = area1Average > 0 && area2Average > 0 ? (area1Average < area2Average ? 1 : area2Average < area1Average ? 2 : 0) : 0;
      if (winner === 1) area1Wins += 1;
      if (winner === 2) area2Wins += 1;
      return { category, area1Average, area2Average, winner };
    });

    return { results, area1Wins, area2Wins, overallWinner: area1Wins === area2Wins ? 0 : area1Wins > area2Wins ? 1 : 2 };
  }, [area1, area2, comparisonActive, data]);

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
        <h1 className="mt-2 text-3xl font-medium tracking-tight">Compare neighborhood costs</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">See which area has the lower average price across the categories in the dataset.</p>
      </header>

      <section className="grid items-end gap-4 rounded-xl border bg-card p-5 md:grid-cols-[1fr_auto_1fr]">
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">First neighborhood</label>
          <Select value={area1} onValueChange={(value) => { setArea1(value); setComparisonActive(false); }}>
            <SelectTrigger className="h-11 text-base"><SelectValue placeholder="Choose an area" /></SelectTrigger>
            <SelectContent>{areas.map((area) => <SelectItem key={area} value={area} disabled={area === area2}>{area}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        <Button onClick={() => setComparisonActive(true)} disabled={!area1 || !area2} className="h-11 rounded-md px-5">
          <Swords className="h-4 w-4" /> Compare
        </Button>

        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Second neighborhood</label>
          <Select value={area2} onValueChange={(value) => { setArea2(value); setComparisonActive(false); }}>
            <SelectTrigger className="h-11 text-base"><SelectValue placeholder="Choose an area" /></SelectTrigger>
            <SelectContent>{areas.map((area) => <SelectItem key={area} value={area} disabled={area === area1}>{area}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </section>

      {comparison && (
        <div className="space-y-6">
          <section className="grid gap-4 rounded-xl border bg-card p-6 md:grid-cols-[1fr_auto_1fr] md:items-center">
            <div className={`text-center md:text-right ${comparison.overallWinner === 1 ? "text-primary" : "text-foreground"}`}>
              <p className="text-lg font-medium">{area1}</p>
              <p className="mt-1 text-4xl font-medium tabular-nums">{comparison.area1Wins}</p>
              <p className="text-sm text-muted-foreground">lower-cost categories</p>
            </div>
            <div className="text-center text-sm text-muted-foreground">versus</div>
            <div className={`text-center md:text-left ${comparison.overallWinner === 2 ? "text-primary" : "text-foreground"}`}>
              <p className="text-lg font-medium">{area2}</p>
              <p className="mt-1 text-4xl font-medium tabular-nums">{comparison.area2Wins}</p>
              <p className="text-sm text-muted-foreground">lower-cost categories</p>
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            {comparison.results.map((result) => (
              <article key={result.category} className="rounded-lg border bg-card p-5">
                <h2 className="text-sm font-medium text-muted-foreground">{result.category}</h2>
                <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <p className={`text-xl tabular-nums ${result.winner === 1 ? "font-medium text-primary" : ""}`}>{formatInr(result.area1Average)}</p>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  <p className={`text-right text-xl tabular-nums ${result.winner === 2 ? "font-medium text-primary" : ""}`}>{formatInr(result.area2Average)}</p>
                </div>
                <div className="mt-2 grid grid-cols-2 text-xs text-muted-foreground">
                  <span>{area1}</span><span className="text-right">{area2}</span>
                </div>
              </article>
            ))}
          </div>

          <section className="rounded-xl border border-primary/25 bg-primary/10 p-6 text-center">
            <Trophy className="mx-auto h-7 w-7 text-primary" />
            <h2 className="mt-3 text-xl font-medium">
              {comparison.overallWinner === 0 ? "The comparison is tied" : `${comparison.overallWinner === 1 ? area1 : area2} is lower across more categories`}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">Based on the average contributed prices currently available.</p>
          </section>
        </div>
      )}
    </div>
  );
}
