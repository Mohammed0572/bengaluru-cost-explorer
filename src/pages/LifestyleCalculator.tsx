import { useLanguage } from "@/lib/i18n-context";
import { PageSkeleton } from "@/components/LoadingSkeleton";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCostData } from "@/hooks/use-cost-data";
import { latestCostSnapshots } from "@/lib/affordability";
import { formatInr, neighborhoods, budgetPrice, priceUnit } from "@/lib/prices";
import { Copy, Download, Utensils, Car, Dumbbell, Film } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const HOUSING_OPTIONS = ["PG Accommodation", "1BHK Rent", "2BHK Rent", "3BHK Rent"];
const COLORS = [1, 2, 3, 4, 5].map(index => `hsl(var(--chart-${index}))`);

const PRESETS = [
  { id: "student", label: "Student / PG", housing: "PG Accommodation", eatingOut: 1, transport: 0, fitness: 0, entertainment: 1 },
  { id: "fresher", label: "Fresher / 1BHK", housing: "1BHK Rent", eatingOut: 2, transport: 1, fitness: 1, entertainment: 1 },
  { id: "couple", label: "Couple / 2BHK", housing: "2BHK Rent", eatingOut: 2, transport: 2, fitness: 1, entertainment: 2 },
  { id: "family", label: "Family / 3BHK", housing: "3BHK Rent", eatingOut: 1, transport: 3, fitness: 2, entertainment: 1 },
] as const;

export default function LifestyleCalculator() {
  const { t, label } = useLanguage();
  const { toast } = useToast();
  const { items: rawItems, sample, loading } = useCostData();
  const data = useMemo(() => latestCostSnapshots(rawItems), [rawItems]);
  const [searchParams, setSearchParams] = useSearchParams();
  const uniqueAreas = neighborhoods(data);

  const paramArea = searchParams.get("area") ?? "";
  const paramHousing = searchParams.get("housing") ?? "";
  const paramIncome = searchParams.get("income") ?? "";

  const area = uniqueAreas.includes(paramArea) ? paramArea : uniqueAreas[0] ?? "All Areas";
  const housing = HOUSING_OPTIONS.includes(paramHousing) ? paramHousing : "1BHK Rent";
  const [incomeInput, setIncomeInput] = useState(paramIncome);

  // Dials
  const [eatingOut, setEatingOut] = useState<number>(2); // 0-4
  const [transport, setTransport] = useState<number>(1); // 0-3
  const [fitness, setFitness] = useState<number>(1); // 0-2
  const [entertainment, setEntertainment] = useState<number>(1); // 0-3

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    updateParam("housing", preset.housing);
    setEatingOut(preset.eatingOut);
    setTransport(preset.transport);
    setFitness(preset.fitness);
    setEntertainment(preset.entertainment);
  };

  const rentConfidence = (() => {
    const target = housing.toLowerCase().replace(/\s+/g, "").replace(/rent$/, "");
    const local = data.filter(
      (item) =>
        item.area === area &&
        item.category === "Housing" &&
        priceUnit(item.unit) === "month" &&
        item.item.toLowerCase().replace(/\s+/g, "").replace(/rent$/, "") === target,
    );
    if (local.length === 0) return { local: false, range: null, sampleSize: null, observedAt: null };
    const preferred = [...local].sort((a, b) => (b.observed_at ?? "").localeCompare(a.observed_at ?? ""))[0];
    const range =
      preferred.p25_price != null && preferred.p75_price != null && preferred.p25_price > 0 && preferred.p75_price > preferred.p25_price
        ? `IQR (p25–p75) ${formatInr(preferred.p25_price)}–${formatInr(preferred.p75_price)}`
        : preferred.min_price != null && preferred.max_price != null && preferred.min_price > 0 && preferred.max_price > preferred.min_price
          ? `${t("range")} ${formatInr(preferred.min_price)}–${formatInr(preferred.max_price)}`
          : null;
    return {
      local: true,
      range,
      sampleSize: preferred.sample_size ?? null,
      observedAt: preferred.observed_at ?? null,
    };
  })();

  if (loading) return <PageSkeleton />;

  const getCost = (category: string, item: string, unit = "month", fallback = 0) =>
    budgetPrice(data, area, category, item, unit) ?? fallback;

  const baseRent = budgetPrice(data, area, "Housing", housing, "month");
  const utilities = getCost("Utilities", "Electricity") + getCost("Utilities", "Internet") + getCost("Utilities", "Water");
  const totalHousing = (baseRent ?? 0) + (housing === "PG Accommodation" ? 0 : utilities);

  // Food
  const groceries = getCost("Food", "Groceries");
  const diningMeal = getCost("Food", "Restaurant Meal", "meal", 300);
  const diningCost = [0, 4, 8, 15, 30][eatingOut] * diningMeal;
  const totalFood = groceries + diningCost;

  // Transport
  let totalTransport: number;
  if (transport === 0) totalTransport = getCost("Transportation", "Metro");
  else if (transport === 1) totalTransport = getCost("Transportation", "Auto", "ride") * 20;
  else if (transport === 2) totalTransport = getCost("Transportation", "Ola/Uber", "ride") * 20;
  else totalTransport = getCost("Transportation", "Petrol", "liter") * 40 + getCost("Transportation", "Bike");

  // Fitness
  let totalFitness = 0;
  if (fitness === 1) totalFitness = getCost("Fitness & Lifestyle", "Budget");
  else if (fitness === 2) totalFitness = getCost("Fitness & Lifestyle", "Premium");

  // Entertainment
  const movie = getCost("Entertainment", "Movie", "ticket", 300);
  const pub = getCost("Entertainment", "Pub", "person", 1500);
  const streaming = getCost("Entertainment", "Streaming", "month", 650);

  let totalEnt = streaming;
  if (entertainment === 1) totalEnt += movie * 2;
  if (entertainment === 2) totalEnt += movie * 2 + pub * 1;
  if (entertainment === 3) totalEnt += movie * 4 + pub * 4;

  // Healthcare
  const totalHealth = getCost("Healthcare", "Pharmacy", "month", 800);

  const breakdown = [
    { name: "Housing & Utilities", value: Math.round(totalHousing) },
    { name: "Food & Dining", value: Math.round(totalFood) },
    { name: "Transport", value: Math.round(totalTransport) },
    { name: "Lifestyle & Fitness", value: Math.round(totalFitness + totalEnt) },
    { name: "Healthcare", value: Math.round(totalHealth) },
  ].filter((item) => item.value > 0);

  const localizedBreakdown = breakdown.map(item => ({ ...item, name: label(item.name) }));
  const totalCost = breakdown.reduce((acc, curr) => acc + curr.value, 0);
  const income = Number(incomeInput) > 0 ? Number(incomeInput) : null;
  const rentToIncome = income && baseRent != null ? Math.round((baseRent / income) * 100) : null;
  const savings = income != null ? income - totalCost : null;

  const copySummary = () => {
    const text = `${t("bengaluru")} · ${t("navBudget")} · ${label(area)} · ${label(housing)}${sample ? t("sampleSuffix") : ""}\n${t("estimatedMonthlyCost")} ${formatInr(totalCost)}${baseRent === null ? " · " + t("rentExcludedForThisHousingChoice") : ""}\n` +
      (savings !== null ? `${t("savings")} ${formatInr(savings)} / ${t("month")}\n` : "") +
      `\n` +
      localizedBreakdown.map((b) => `- ${b.name}: ${formatInr(b.value)}`).join("\n");
    navigator.clipboard.writeText(text);
    toast({ title: t("copied"), description: t("summaryCopiedToClipboard") });
  };

  const downloadCsv = () => {
    const rows = [
      ["area", "housing", "category", "monthly_inr"],
      ...breakdown.map((b) => [area, housing, b.name, String(b.value)]),
      [area, housing, "Total Estimated", String(totalCost)],
    ];
    if (income !== null) {
      rows.push([area, housing, "Monthly Take-home", String(income)]);
      rows.push([area, housing, "Estimated Savings", String(income - totalCost)]);
    }
    const csv = rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bengaluru-budget-${area.toLowerCase().replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">{t("budgetPlanning")}{sample && t("sampleSuffix")}</p>
        <h1 className="text-3xl font-medium tracking-tight">
          {t("buildABengaluruBudget")}
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          {t("budgetIntro")}
        </p>
      </div>

      <section className="flex flex-wrap items-center gap-2" aria-label={t("lifestylePresets")}>
        <span className="mr-1 text-xs font-medium text-muted-foreground">{t("lifestylePresets")}</span>
        {PRESETS.map((preset) => (
          <Button
            key={preset.id}
            type="button"
            variant={housing === preset.housing ? "secondary" : "outline"}
            size="sm"
            onClick={() => applyPreset(preset)}
          >
            {label(preset.label)}
          </Button>
        ))}
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium">{t("neighborhood")}</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={area} onValueChange={(v) => updateParam("area", v)}>
                  <SelectTrigger aria-label={t("neighborhood")} className="w-full">
                    <SelectValue placeholder={t("neighborhood")} />
                  </SelectTrigger>
                  <SelectContent>
                    {!uniqueAreas.length && <SelectItem value="All Areas">{t("allAreas")}</SelectItem>}
                    {uniqueAreas.map((a) => <SelectItem key={a} value={a}>{label(a)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium">{t("income")}</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  type="number"
                  min={0}
                  step={5000}
                  aria-label={t("income")}
                  placeholder={t("incomeHint")}
                  value={incomeInput}
                  onChange={(e) => {
                    setIncomeInput(e.target.value);
                    updateParam("income", e.target.value);
                  }}
                />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium">{t("housingPreference")}</h3>
            <div className="grid grid-cols-2 gap-3">
              {HOUSING_OPTIONS.map((opt) => {
                const cost = budgetPrice(data, area, "Housing", opt, "month");
                const isSelected = housing === opt;
                return (
                  <button
                    key={opt}
                    aria-pressed={isSelected}
                    onClick={() => updateParam("housing", opt)}
                    className={`w-full rounded-lg border p-4 text-left transition-colors ${isSelected ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}
                  >
                    <div className="font-medium">{label(opt)}</div>
                    <div className="text-sm text-muted-foreground mt-1">{cost !== null ? `${formatInr(cost)} / ${t("month")}` : t("noRent")}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-medium">{t("everydayChoices")}</h3>

            <div className="space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
                <span className="font-medium flex items-center gap-2"><Utensils className="w-4 h-4" /> {t("diningOut")}</span>
                <span className="text-muted-foreground">{label(["Cook at home", "Weekends only", "Twice a week", "Every other day", "Daily delivery"][eatingOut])}</span>
              </div>
              <Slider aria-label={t("diningOut")} value={[eatingOut]} max={4} step={1} onValueChange={(v) => setEatingOut(v[0])} />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
                <span className="font-medium flex items-center gap-2"><Car className="w-4 h-4" /> {t("catTransportation")}</span>
                <span className="text-muted-foreground">{label(["Bus/Metro", "Occasional auto", "Regular cabs", "Own vehicle"][transport])}</span>
              </div>
              <Slider aria-label={t("catTransportation")} value={[transport]} max={3} step={1} onValueChange={(v) => setTransport(v[0])} />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
                <span className="font-medium flex items-center gap-2"><Dumbbell className="w-4 h-4" /> {t("catFitness")}</span>
                <span className="text-muted-foreground">{label(["Home/Park", "Budget Gym", "Premium Club"][fitness])}</span>
              </div>
              <Slider aria-label={t("catFitness")} value={[fitness]} max={2} step={1} onValueChange={(v) => setFitness(v[0])} />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
                <span className="font-medium flex items-center gap-2"><Film className="w-4 h-4" /> {t("entertainment")}</span>
                <span className="text-muted-foreground">{label(["Homebody", "Movies", "Movies + Pubs", "Frequent nights out"][entertainment])}</span>
              </div>
              <Slider aria-label={t("entertainment")} value={[entertainment]} max={3} step={1} onValueChange={(v) => setEntertainment(v[0])} />
            </div>
          </div>
        </div>

        <div className="min-w-0 self-start lg:sticky lg:top-6">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{t("estimatedMonthlyCost")}</CardDescription>
              <CardTitle className="mt-2 text-4xl font-medium text-primary tabular-nums">
                {formatInr(totalCost)}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 pt-2">
              <p className="text-xs text-muted-foreground">
                {rentConfidence.local
                  ? [
                      `${t("localPrices")} · ${label(area)} · ${label(housing)}`,
                      rentConfidence.range,
                      rentConfidence.sampleSize != null && `n=${rentConfidence.sampleSize}`,
                      rentConfidence.observedAt && rentConfidence.observedAt,
                    ].filter(Boolean).join(" · ")
                  : `${label(area)} · ${label(housing)} · ${t("cityFallback")}`}
              </p>
              {baseRent === null && <p className="text-sm text-primary">{t("rentExcludedForThisHousingChoice")}</p>}

              {income !== null && (
                <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/30 p-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">{t("renttoincome")}</p>
                    <p className="mt-0.5 font-medium tabular-nums">
                      {rentToIncome != null ? `${rentToIncome}%` : "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{t("savings")}</p>
                    <p className={`mt-0.5 font-medium tabular-nums ${savings != null && savings < 0 ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}>
                      {savings != null ? formatInr(savings) : "—"}
                    </p>
                  </div>
                </div>
              )}

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      isAnimationActive={false}
                      data={localizedBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={0}
                      dataKey="value"
                    >
                      {breakdown.map((_entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                          stroke="hsl(var(--card))"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))", borderRadius: "8px" }}
                      itemStyle={{ color: "hsl(var(--foreground))" }}
                      formatter={(value) => [`₹${Number(value ?? 0).toLocaleString("en-IN")}`, undefined]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="divide-y">
                {localizedBreakdown.map((item, i) => (
                  <div key={item.name} className="flex justify-between items-center gap-2 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="size-2 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <span className="font-medium tabular-nums">{formatInr(item.value)}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button onClick={copySummary} className="h-11 rounded-md">
                  <Copy className="w-4 h-4" /> {t("copyBreakdown")}
                </Button>
                <Button variant="outline" onClick={downloadCsv} className="h-11 rounded-md">
                  <Download className="w-4 h-4" /> {t("exportCSV")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
