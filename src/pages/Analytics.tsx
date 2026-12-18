import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { fetchCostData, CostItem } from "@/lib/mock-data";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const chartText = "#a99d8e";
const chartGrid = "#403a33";
const formatInr = (value: number) => `₹${value.toLocaleString("en-IN")}`;

const monthLabel = (month: string) => new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
}).format(new Date(`${month}-01T12:00:00`));

export default function Analytics() {
  const [data, setData] = useState<CostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState("");

  useEffect(() => {
    fetchCostData().then((items) => {
      setData(items);
      setLoading(false);
    });
  }, []);

  const categoryData = useMemo(() => {
    const stats: Record<string, { total: number; count: number }> = {};
    data.forEach((item) => {
      const category = item.category;
      if (!stats[category]) stats[category] = { total: 0, count: 0 };
      stats[category].total += Number(item.avg_price || 0);
      stats[category].count += 1;
    });
    return Object.entries(stats)
      .map(([name, statsForCategory]) => ({ name, avg: Math.round(statsForCategory.total / statsForCategory.count) }))
      .sort((a, b) => b.avg - a.avg);
  }, [data]);

  const trendSeries = useMemo(() => {
    const groups = new Map<string, { category: string; item: string; area: string; unit: string; months: Map<string, number[]> }>();
    data.forEach((entry) => {
      const month = entry.created_at?.slice(0, 7);
      if (!month || !/^\d{4}-\d{2}$/.test(month)) return;
      const key = [entry.category, entry.item, entry.area, entry.unit].join("\u0000");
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
        <p className="text-sm font-medium text-primary">Bengaluru cost guide</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight">Cost trends</h1>
        <p className="mt-2 text-muted-foreground">Price history from dated contributions, alongside current category averages</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-lg font-medium">Price history</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  {historyPointCount} {historyPointCount === 1 ? "month" : "months"} recorded
                </p>
              </div>
              {trendSeries.length > 0 && (
                <Select value={activeSeries?.key} onValueChange={setSelectedSeries}>
                  <SelectTrigger className="w-full sm:w-[280px]"><SelectValue placeholder="Choose a price item" /></SelectTrigger>
                  <SelectContent>
                    {trendSeries.map((series) => <SelectItem key={series.key} value={series.key}>{series.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[320px]">
              {activeSeries ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeSeries.points} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                    <CartesianGrid strokeDasharray="2 4" stroke={chartGrid} vertical={false} />
                    <XAxis dataKey="month" stroke={chartText} tickLine={false} axisLine={false} />
                    <YAxis stroke={chartText} tickLine={false} axisLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", color: "hsl(var(--foreground))" }}
                      labelStyle={{ color: "hsl(var(--muted-foreground))" }}
                      formatter={(value) => formatInr(Number(value ?? 0))}
                    />
                    <Line type="monotone" dataKey="average" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Average price" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-center text-sm text-muted-foreground">
                  No dated price records are available yet.
                </div>
              )}
            </div>
            {historyPointCount < 2 && (
              <p className="mt-3 text-xs text-muted-foreground">A trend appears after contributions for this item arrive in at least two different months.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Average by category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ left: 12, right: 8 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke={chartGrid} horizontal={false} />
                  <XAxis type="number" stroke={chartText} tickLine={false} axisLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
                  <YAxis dataKey="name" type="category" stroke={chartText} tickLine={false} axisLine={false} width={90} />
                  <Tooltip
                    cursor={{ fill: "hsl(var(--muted))" }}
                    contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                    formatter={(value) => formatInr(Number(value ?? 0))}
                  />
                  <Bar dataKey="avg" fill="#f59e0b" radius={[0, 4, 4, 0]} name="Average cost" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
