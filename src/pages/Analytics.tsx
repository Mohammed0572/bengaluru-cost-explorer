import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { fetchCostData, CostItem } from "@/lib/mock-data";
import { Loader2 } from "lucide-react";

const trendData = [
  { month: "Jan", housing: 20000, food: 8000, transport: 3000 },
  { month: "Feb", housing: 20500, food: 8200, transport: 3100 },
  { month: "Mar", housing: 20500, food: 8500, transport: 3100 },
  { month: "Apr", housing: 21000, food: 8400, transport: 3200 },
  { month: "May", housing: 22000, food: 9000, transport: 3500 },
  { month: "Jun", housing: 22500, food: 9200, transport: 3600 },
];

const chartText = "#a99d8e";
const chartGrid = "#403a33";
const formatInr = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export default function Analytics() {
  const [data, setData] = useState<CostItem[]>([]);
  const [loading, setLoading] = useState(true);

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
        <p className="mt-2 text-muted-foreground">Six months of contributed price movement and category averages</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Monthly movement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke={chartGrid} vertical={false} />
                  <XAxis dataKey="month" stroke={chartText} tickLine={false} axisLine={false} />
                  <YAxis stroke={chartText} tickLine={false} axisLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                    formatter={(value: number) => formatInr(value)}
                  />
                  <Line type="monotone" dataKey="housing" stroke="#f59e0b" strokeWidth={2.5} dot={false} name="Housing" />
                  <Line type="monotone" dataKey="food" stroke="#a99d8e" strokeWidth={2} dot={false} name="Food" />
                  <Line type="monotone" dataKey="transport" stroke="#6d665d" strokeWidth={2} dot={false} name="Transport" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-primary" />Housing</span>
              <span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-[#a99d8e]" />Food</span>
              <span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-[#6d665d]" />Transport</span>
            </div>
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
                    formatter={(value: number) => formatInr(value)}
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
