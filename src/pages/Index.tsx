import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { StatCard } from "@/components/dashboard/StatCard";
import { CostDistributionChart } from "@/components/dashboard/CostDistributionChart";
import { RecentContributions } from "@/components/dashboard/RecentContributions";
import { NeighborhoodSelector } from "@/components/dashboard/NeighborhoodSelector";
import { ContributeForm } from "@/components/ContributeForm";
import { Calculator, IndianRupee, Loader2, Tags, TrendingUp } from "lucide-react";
import { fetchCostData, CostItem } from "@/lib/mock-data";
import type { DashboardContextType } from "@/components/layout/DashboardLayout";

const formatInr = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;

export default function Index() {
  const [items, setItems] = useState<CostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArea, setSelectedArea] = useState("All Areas");
  const { searchTerm } = useOutletContext<DashboardContextType>();

  const loadData = async () => {
    setLoading(true);
    const data = await fetchCostData();
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetchCostData().then((data) => {
      if (!active) return;
      setItems(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = items.filter((item) => {
    const itemName = item.item || "";
    const itemArea = item.area || "";
    const matchesSearch = itemName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesArea = selectedArea === "All Areas" || itemArea === selectedArea;
    return matchesSearch && matchesArea;
  });

  const categoryStats = useMemo(() => {
    const stats: Record<string, { total: number; count: number }> = {};
    filteredItems.forEach((item) => {
      const category = item.category;
      if (!stats[category]) stats[category] = { total: 0, count: 0 };
      stats[category].total += Number(item.avg_price || item.amount || 0);
      stats[category].count += 1;
    });

    return Object.entries(stats)
      .map(([name, data]) => ({ name, value: Math.round(data.total / data.count) }))
      .sort((a, b) => b.value - a.value);
  }, [filteredItems]);

  const totalValue = categoryStats.reduce((sum, category) => sum + category.value, 0);
  const highestCategory = categoryStats[0];
  const housingCost = categoryStats.find((category) => category.name === "Housing")?.value || 0;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading cost data</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border bg-card p-6 md:p-8">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-medium text-primary">Bengaluru cost guide</p>
          <h1 className="text-3xl font-medium tracking-tight text-foreground md:text-4xl">
            Cost of living by neighborhood
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Compare contributed prices across Bengaluru, from a 1BHK in Indiranagar to a masala dosa in Jayanagar.
          </p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border bg-background px-4 py-3">
            <p className="text-sm text-muted-foreground">Contributions</p>
            <p className="mt-1 text-xl font-medium tabular-nums">{items.length} data points</p>
          </div>
          <div className="rounded-lg border bg-background px-4 py-3">
            <p className="text-sm text-muted-foreground">Average 1BHK rent</p>
            <p className="mt-1 text-xl font-medium tabular-nums">₹22,000 per month</p>
          </div>
        </div>
      </section>

      <NeighborhoodSelector selectedArea={selectedArea} onSelectArea={setSelectedArea} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Average listed cost" value={formatInr(totalValue)} icon={<Calculator />} />
        <StatCard
          title="Highest category"
          value={highestCategory?.name || "No data"}
          icon={<TrendingUp />}
          trend={highestCategory ? formatInr(highestCategory.value) : undefined}
          trendUp={false}
        />
        <StatCard title="Matching data points" value={filteredItems.length} icon={<Tags />} />
        <StatCard title="Average housing cost" value={formatInr(housingCost)} icon={<IndianRupee />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
        <section className="rounded-xl border bg-card p-6">
          {filteredItems.length > 0 ? (
            <CostDistributionChart categoryStats={categoryStats} totalValue={totalValue} />
          ) : (
            <div className="flex min-h-[280px] items-center justify-center text-sm text-muted-foreground">
              No data matches this neighborhood and search
            </div>
          )}
        </section>

        <section className="rounded-xl border bg-card p-6">
          <h2 className="text-lg font-medium">Contribute a price</h2>
          <p className="mt-1 text-sm text-muted-foreground">Add a recent cost to improve the neighborhood picture.</p>
          <div className="mt-5">
            <ContributeForm onDataAdded={loadData} />
          </div>
        </section>
      </div>

      <RecentContributions items={filteredItems} />
    </div>
  );
}
