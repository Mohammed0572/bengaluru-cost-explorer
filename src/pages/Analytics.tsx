import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { CostDistributionChart } from "@/components/dashboard/CostDistributionChart";
import { useCostData } from "@/hooks/use-cost-data";
import { formatInr } from "@/lib/prices";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const chartText = "#a99d8e";
const chartGrid = "#403a33";

const monthLabel = (month: string) => new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
}).format(new Date(`${month}-01T12:00:00`));

export default function Analytics() {
  const { items: data, sample, loading } = useCostData();
  const [selectedSeries, setSelectedSeries] = useState("");

  const trendSeries = useMemo(() => {
    const groups = new Map<string, { category: string; item: string; area: string; unit: string; months: Map<string, number[]> }>();
    data.forEach((entry) => {
      const month = entry.created_at?.slice(0, 7);
      if (!month || !/^\d{4}-\d{2}$/.test(month)) return;
      const key = JSON.stringify([entry.category, entry.item, entry.area, entry.unit]);
      let group = groups.get(key);
      if (!group) {
        group = { category: entry.category, item: entry.item, area: entry.area, unit: entry.unit, months: new Map() };
        groups.set(key, group);
      }
      const prices = group.months.get(month) ?? [];
      prices.push(Number(entry.avg_price || 0));
      group.months.set(month, prices);
    });

    return [...groups.entries()].map(([key, group]) => ({
      key,
      unit: group.unit,
      label: `${group.item} · ${group.area} · ${group.unit}`,
      points: [...group.months.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, prices]) => ({
        month: monthLabel(month),
        average: Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length),
        records: prices.length,
      })),
    })).sort((a, b) => b.points.length - a.points.length || a.label.localeCompare(b.label));
  }, [data]);

  const activeSeries = trendSeries.find((series) => series.key === selectedSeries) ?? trendSeries[0];
  const historyPointCount = activeSeries?.points.length ?? 0;

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading analytics</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium text-primary">Bengaluru cost guide{sample && " · Sample prices"}</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight">Cost trends</h1>
        <p className="mt-2 text-muted-foreground">Follow one item over time or compare categories priced in the same unit</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,1fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <CardTitle className="text-lg font-medium">Price history</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  {historyPointCount} {historyPointCount === 1 ? "month" : "months"} recorded
                </p>
              </div>
              {trendSeries.length > 0 && (
                <Select value={activeSeries?.key} onValueChange={setSelectedSeries}>
                  <SelectTrigger aria-label="Price history item" className="w-full xl:w-[280px]"><SelectValue placeholder="Choose a price item" /></SelectTrigger>
                  <SelectContent className="max-w-[calc(100vw-32px)]">
                    {trendSeries.map((series) => <SelectItem key={series.key} value={series.key}>{series.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {historyPointCount > 1 ? (
              <div className="h-80 text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeSeries.points} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                    <CartesianGrid strokeDasharray="2 4" stroke={chartGrid} vertical={false} />
                    <XAxis dataKey="month" stroke={chartText} tickLine={false} axisLine={false} />
                    <YAxis stroke={chartText} tickLine={false} axisLine={false} width={80} allowDecimals={false} tickFormatter={formatInr} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", color: "hsl(var(--foreground))" }}
                      labelStyle={{ color: "hsl(var(--muted-foreground))" }}
                      formatter={(value) => formatInr(Number(value ?? 0))}
                    />
                    <Line isAnimationActive={false} type="linear" dataKey="average" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Average price" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : activeSeries ? (
              <div className="space-y-3 border-t pt-5">
                <p className="text-sm text-muted-foreground">{activeSeries.points[0].month} · {activeSeries.points[0].records} {activeSeries.points[0].records === 1 ? "record" : "records"}</p>
                <p className="text-3xl font-medium tabular-nums">
                  {formatInr(activeSeries.points[0].average)} <span className="text-sm font-normal text-muted-foreground">/ {activeSeries.unit}</span>
                </p>
                <p className="text-sm text-muted-foreground">A trend needs prices from at least two months</p>
              </div>
            ) : <p className="text-sm text-muted-foreground">No dated prices yet</p>}
          </CardContent>
        </Card>
        <CostDistributionChart items={data} />
      </div>
    </div>
  );
}
