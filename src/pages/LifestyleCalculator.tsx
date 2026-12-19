import { useState } from "react";
import { useCostData } from "@/hooks/use-cost-data";
import { formatInr, neighborhoods, budgetPrice } from "@/lib/prices";
import { Loader2, Copy, Utensils, Car, Dumbbell, Film } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const HOUSING_OPTIONS = ["PG Accommodation", "1BHK Rent", "2BHK Rent", "3BHK Rent"];
const COLORS = ["#f59e0b", "#d9c8ad", "#a99d8e", "#80776c", "#5f5952"];

export default function LifestyleCalculator() {
  const { toast } = useToast();
  const { items: data, sample, loading } = useCostData();
  const uniqueAreas = neighborhoods(data);
  const [selection, setArea] = useState("");
  const area = uniqueAreas.includes(selection) ? selection : uniqueAreas[0] ?? "All Areas";
  const [housing, setHousing] = useState<string>("1BHK Rent");

  // Dials
  const [eatingOut, setEatingOut] = useState<number>(2); // 0-4
  const [transport, setTransport] = useState<number>(1); // 0-3
  const [fitness, setFitness] = useState<number>(1); // 0-2
  const [entertainment, setEntertainment] = useState<number>(1); // 0-3

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading prices</p>
      </div>
    );
  }

  const getCost = (category: string, item: string, unit = "month", fallback = 0) =>
    budgetPrice(data, area, category, item, unit) ?? fallback;

  const baseRent = budgetPrice(data, area, "Housing", housing, "month");
  const utilities = getCost("Utilities", "Electricity") + getCost("Utilities", "Internet") + getCost("Utilities", "Water");
  const totalHousing = (baseRent ?? 0) + (housing === "PG Accommodation" ? 0 : utilities); // PG usually includes utilities

  // Food
  const groceries = getCost("Food", "Groceries");
  const diningMeal = getCost("Food", "Restaurant Meal", "meal", 300);
  const diningCost = [0, 4, 8, 15, 30][eatingOut] * diningMeal; // meals per month
  const totalFood = groceries + diningCost;

  // Transport
  let totalTransport: number;
  if (transport === 0) totalTransport = getCost("Transportation", "Metro"); // Metro
  else if (transport === 1) totalTransport = getCost("Transportation", "Auto", "ride") * 20; // Auto occasionally
  else if (transport === 2) totalTransport = getCost("Transportation", "Ola/Uber", "ride") * 20; // Cab occasionally
  else totalTransport = getCost("Transportation", "Petrol", "liter") * 40 + getCost("Transportation", "Bike"); // Own vehicle approx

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
  ].filter(item => item.value > 0);

  const totalCost = breakdown.reduce((acc, curr) => acc + curr.value, 0);

  const copySummary = () => {
    const text = `Bengaluru budget · ${area}${sample ? " (sample prices)" : ""}\nEstimated monthly cost ${formatInr(totalCost)}${baseRent === null ? " (rent excluded)" : ""}\n\n` +
      breakdown.map(b => `- ${b.name}: ${formatInr(b.value)}`).join('\n');
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Summary copied to clipboard" });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">Budget planning{sample && " · Sample prices"}</p>
        <h1 className="text-3xl font-medium tracking-tight">
          Build a Bengaluru budget
        </h1>
        <p className="text-muted-foreground max-w-2xl">Estimate monthly spending on rent, meals, transport and leisure</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: Controls */}
        <div className="space-y-8">
          {/* Section 1: Area */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg font-medium">Neighborhood</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={area} onValueChange={setArea}>
                <SelectTrigger aria-label="Neighborhood" className="w-full">
                  <SelectValue placeholder="Select neighborhood" />
                </SelectTrigger>
                <SelectContent>
                  {!uniqueAreas.length && <SelectItem value="All Areas">All neighborhoods</SelectItem>}
                  {uniqueAreas.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Section 2: Housing */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center gap-2">Housing preference</h3>
            <div className="grid grid-cols-2 gap-3">
              {HOUSING_OPTIONS.map(opt => {
                const cost = budgetPrice(data, area, "Housing", opt, "month");
                const isSelected = housing === opt;
                return (
                  <button
                    key={opt}
                    aria-pressed={isSelected}
                    onClick={() => setHousing(opt)}
                    className={`w-full rounded-lg border p-4 text-left transition-colors ${isSelected ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}
                  >
                    <div className="font-medium">{opt}</div>
                    <div className="text-sm text-muted-foreground mt-1">{cost !== null ? `${formatInr(cost)} / month` : "No rent data"}</div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Section 3: Lifestyle Dials */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium flex items-center gap-2">Everyday choices</h3>

            {/* Eating Out */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium flex items-center gap-2"><Utensils className="w-4 h-4"/> Dining out</span>
                <span className="text-muted-foreground">{["Cook at home", "Weekends only", "Twice a week", "Every other day", "Daily delivery"][eatingOut]}</span>
              </div>
              <Slider aria-label="Dining out" value={[eatingOut]} max={4} step={1} onValueChange={(v) => setEatingOut(v[0])} />
            </div>

            {/* Transport */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium flex items-center gap-2"><Car className="w-4 h-4"/> Transport</span>
                <span className="text-muted-foreground">{["Bus/Metro", "Occasional auto", "Regular cabs", "Own vehicle"][transport]}</span>
              </div>
              <Slider aria-label="Transport" value={[transport]} max={3} step={1} onValueChange={(v) => setTransport(v[0])} />
            </div>

            {/* Fitness */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium flex items-center gap-2"><Dumbbell className="w-4 h-4"/> Fitness</span>
                <span className="text-muted-foreground">{["Home/Park", "Budget Gym", "Premium Club"][fitness]}</span>
              </div>
              <Slider aria-label="Fitness" value={[fitness]} max={2} step={1} onValueChange={(v) => setFitness(v[0])} />
            </div>

            {/* Entertainment */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium flex items-center gap-2"><Film className="w-4 h-4"/> Entertainment</span>
                <span className="text-muted-foreground">{["Homebody", "Movies", "Movies + Pubs", "Frequent nights out"][entertainment]}</span>
              </div>
              <Slider aria-label="Entertainment" value={[entertainment]} max={3} step={1} onValueChange={(v) => setEntertainment(v[0])} />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Results */}
        <div className="min-w-0 self-start lg:sticky lg:top-6">
          <Card>

            <CardHeader className="pb-2">
              <CardDescription>Estimated monthly cost</CardDescription>
              <CardTitle className="mt-2 text-4xl font-medium text-primary tabular-nums">
                {formatInr(totalCost)}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 pt-2">
              <p className="text-sm text-muted-foreground">
                Estimates use local prices when available, then city prices or defaults. Missing costs are excluded.
              </p>
              {baseRent === null && <p className="text-sm text-primary">Rent excluded for this housing choice</p>}

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      isAnimationActive={false}
                      data={breakdown}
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
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(value) => [`₹${Number(value ?? 0).toLocaleString("en-IN")}`, undefined]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="divide-y">
                {breakdown.map((item, i) => (
                  <div key={item.name} className="flex justify-between items-center gap-2 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="size-2 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <span className="font-medium tabular-nums">{formatInr(item.value)}</span>
                  </div>
                ))}
              </div>

              <Button onClick={copySummary} className="h-11 w-full rounded-md">
                <Copy className="w-4 h-4" /> Copy breakdown
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
