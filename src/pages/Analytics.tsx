import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { CostDistributionChart } from "@/components/dashboard/CostDistributionChart";
import { useCostData } from "@/hooks/use-cost-data";
import { formatInr, isMedianPrice, representativePrice } from "@/lib/prices";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const chartText = "hsl(var(--muted-foreground))";
const chartGrid = "hsl(var(--border))";

const formatPeriodLabel = (period: string, granularity: "monthly" | "daily") => {
  if (granularity === "daily") {
    return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(
      new Date(`${period}T12:00:00`),
    );
  }
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(
    new Date(`${period}-01T12:00:00`),
  );
};

export default function Analytics() {
  const { items: data, sample, loading } = useCostData();
  const [selectedSeries, setSelectedSeries] = useState("");
  const [granularity, setGranularity] = useState<"monthly" | "daily">("monthly");

  const trendSeries = useMemo(() => {
    const groups = new Map<
      string,
      {
        category: string;
        item: string;
        area: string;
        unit: string;
        hasObservedAt: boolean;
        hasMedian: boolean;
        priceType: string | null;
        source: string | null;
        buckets: Map<string, { prices: number[]; p25: number[]; p75: number[]; min: number[]; max: number[]; samples: number[] }>;
      }
    >();

    data.forEach((entry) => {
      const value = representativePrice(entry);
      if (value === null) return;
      const rawDate = entry.observed_at ?? entry.created_at;
      const bucketKey = granularity === "daily" ? rawDate?.slice(0, 10) : rawDate?.slice(0, 7);
      const valid = granularity === "daily"
        ? Boolean(bucketKey && /^\d{4}-\d{2}-\d{2}$/.test(bucketKey))
        : Boolean(bucketKey && /^\d{4}-\d{2}$/.test(bucketKey));
      if (!valid || !bucketKey) return;

      const key = JSON.stringify([entry.category, entry.item, entry.area, entry.unit]);
      let group = groups.get(key);
      if (!group) {
        group = {
          category: entry.category,
          item: entry.item,
          area: entry.area,
          unit: entry.unit,
          hasObservedAt: Boolean(entry.observed_at),
          hasMedian: isMedianPrice(entry),
          priceType: entry.price_type ?? null,
          source: entry.source ?? null,
          buckets: new Map(),
        };
        groups.set(key, group);
      } else {
        if (entry.observed_at) group.hasObservedAt = true;
        if (isMedianPrice(entry)) group.hasMedian = true;
      }

      const bucket = group.buckets.get(bucketKey) ?? { prices: [], p25: [], p75: [], min: [], max: [], samples: [] };
      bucket.prices.push(value);
      if (entry.p25_price != null && entry.p25_price > 0) bucket.p25.push(Number(entry.p25_price));
      if (entry.p75_price != null && entry.p75_price > 0) bucket.p75.push(Number(entry.p75_price));
      if (entry.min_price != null && entry.min_price > 0) bucket.min.push(Number(entry.min_price));
      if (entry.max_price != null && entry.max_price > 0) bucket.max.push(Number(entry.max_price));
      if (entry.sample_size != null && entry.sample_size > 0) bucket.samples.push(Number(entry.sample_size));
      group.buckets.set(bucketKey, bucket);
    });

    return [...groups.entries()]
      .map(([key, group]) => ({
        key,
        unit: group.unit,
        hasObservedAt: group.hasObservedAt,
        metricLabel: group.hasMedian
          ? group.priceType === "asking"
            ? "Median asking rent"
            : "Median price"
          : "Average price",
        source: group.source,
        label: `${group.item} · ${group.area} · ${group.unit}`,
        points: [...group.buckets.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([period, bucket]) => ({
            period,
            label: formatPeriodLabel(period, granularity),
            value: Math.round(bucket.prices.reduce((sum, price) => sum + price, 0) / bucket.prices.length),
            p25: bucket.p25.length ? Math.round(Math.min(...bucket.p25)) : null,
            p75: bucket.p75.length ? Math.round(Math.max(...bucket.p75)) : null,
            min: bucket.min.length ? Math.round(Math.min(...bucket.min)) : null,
            max: bucket.max.length ? Math.round(Math.max(...bucket.max)) : null,
            records: bucket.prices.length,
            sampleSize: bucket.samples.length ? Math.max(...bucket.samples) : null,
          })),
      }))
      .sort((a, b) => b.points.length - a.points.length || a.label.localeCompare(b.label));
  }, [data, granularity]);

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
        <p className="mt-2 text-muted-foreground">
          Follow one item over time using observation dates (falling back to submission dates only for undated rows)
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,1fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <CardTitle className="text-lg font-medium">Price history</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  {historyPointCount} {granularity === "daily" ? (historyPointCount === 1 ? "day" : "days") : (historyPointCount === 1 ? "month" : "months")} recorded
                  {activeSeries && ` · ${activeSeries.metricLabel}`}
                  {activeSeries && !activeSeries.hasObservedAt && " · undated (by submission date)"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-md border bg-muted/40 p-0.5" role="group" aria-label="Trend granularity">
                  <Button
                    type="button"
                    size="sm"
                    variant={granularity === "monthly" ? "secondary" : "ghost"}
                    onClick={() => setGranularity("monthly")}
                  >
                    Monthly
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={granularity === "daily" ? "secondary" : "ghost"}
                    onClick={() => setGranularity("daily")}
                  >
                    Daily
                  </Button>
                </div>
                {trendSeries.length > 0 && (
                  <Select value={activeSeries?.key} onValueChange={setSelectedSeries}>
                    <SelectTrigger aria-label="Price history item" className="w-full sm:w-[260px]">
                      <SelectValue placeholder="Choose a price item" />
                    </SelectTrigger>
                    <SelectContent className="max-w-[calc(100vw-32px)]">
                      {trendSeries.map((series) => (
                        <SelectItem key={series.key} value={series.key}>{series.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {historyPointCount > 1 ? (
              <div className="space-y-3">
                <div className="h-80 text-xs">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={activeSeries.points} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                      <CartesianGrid strokeDasharray="2 4" stroke={chartGrid} vertical={false} />
                      <XAxis dataKey="label" stroke={chartText} tickLine={false} axisLine={false} />
                      <YAxis stroke={chartText} tickLine={false} axisLine={false} width={80} allowDecimals={false} tickFormatter={formatInr} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", color: "hsl(var(--foreground))" }}
                        labelStyle={{ color: "hsl(var(--muted-foreground))" }}
                        formatter={(value, _name, item) => {
                          const payload = item?.payload as {
                            p25: number | null;
                            p75: number | null;
                            min: number | null;
                            max: number | null;
                            sampleSize: number | null;
                          } | undefined;
                          const parts = [formatInr(Number(value ?? 0))];
                          if (payload?.p25 != null && payload?.p75 != null && payload.p25 !== payload.p75) {
                            parts.push(`IQR ${formatInr(payload.p25)}–${formatInr(payload.p75)}`);
                          } else if (payload?.min != null && payload?.max != null && payload.min !== payload.max) {
                            parts.push(`range ${formatInr(payload.min)}–${formatInr(payload.max)}`);
                          }
                          if (payload?.sampleSize != null) {
                            parts.push(`n=${payload.sampleSize}`);
                          }
                          return [parts.join(" · "), activeSeries.metricLabel];
                        }}
                      />
                      <Line isAnimationActive={false} type="linear" dataKey="value" stroke="hsl(var(--chart-1))" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} name={activeSeries.metricLabel} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                {activeSeries.source && (
                  <p className="text-xs text-muted-foreground">Source: {activeSeries.source}</p>
                )}
              </div>
            ) : activeSeries ? (
              <div className="space-y-3 border-t pt-5">
                <p className="text-sm text-muted-foreground">
                  {activeSeries.points[0].label} · {activeSeries.points[0].records} {activeSeries.points[0].records === 1 ? "record" : "records"}
                  {activeSeries.points[0].sampleSize != null && ` · n=${activeSeries.points[0].sampleSize}`}
                </p>
                <p className="text-3xl font-medium tabular-nums">
                  {formatInr(activeSeries.points[0].value)} <span className="text-sm font-normal text-muted-foreground">/ {activeSeries.unit}</span>
                </p>
                {activeSeries.points[0].p25 != null && activeSeries.points[0].p75 != null && activeSeries.points[0].p25 !== activeSeries.points[0].p75 ? (
                  <p className="text-sm text-muted-foreground">
                    IQR (p25–p75): {formatInr(activeSeries.points[0].p25)}–{formatInr(activeSeries.points[0].p75)}
                  </p>
                ) : activeSeries.points[0].min != null && activeSeries.points[0].max != null && activeSeries.points[0].min !== activeSeries.points[0].max ? (
                  <p className="text-sm text-muted-foreground">
                    Range (min–max): {formatInr(activeSeries.points[0].min)}–{formatInr(activeSeries.points[0].max)}
                  </p>
                ) : null}
                <p className="text-sm text-muted-foreground">
                  A trend needs prices from at least two {granularity === "daily" ? "days" : "months"}
                </p>
              </div>
            ) : <p className="text-sm text-muted-foreground">No dated prices yet</p>}
          </CardContent>
        </Card>
        <CostDistributionChart items={data} />
      </div>
    </div>
  );
}
