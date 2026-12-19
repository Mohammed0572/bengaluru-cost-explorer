import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Search } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { CostDistributionChart } from "@/components/dashboard/CostDistributionChart";
import { RecentContributions } from "@/components/dashboard/RecentContributions";
import { NeighborhoodSelector } from "@/components/dashboard/NeighborhoodSelector";
import { ContributeForm } from "@/components/ContributeForm";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCostData } from "@/hooks/use-cost-data";
import { latestCostSnapshots } from "@/lib/affordability";
import { filterPrices, formatInr, housingAverages, neighborhoods } from "@/lib/prices";

export default function Index() {
  const { items: rawItems, loading, sample, refetch } = useCostData();
  const items = useMemo(() => latestCostSnapshots(rawItems), [rawItems]);
  const [searchParams, setSearchParams] = useSearchParams();
  const urlArea = searchParams.get("area") ?? "";
  const [selectedArea, setSelectedArea] = useState(urlArea || "All Areas");
  const [search, setSearch] = useState("");

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading prices</p>
      </div>
    );
  }

  const areas = neighborhoods(items);
  const area = areas.includes(selectedArea) ? selectedArea : "All Areas";
  const filtered = filterPrices(items, area, search);
  const { rent, rent2bhk } = housingAverages(filtered);
  const reset = () => {
    setSelectedArea("All Areas");
    setSearch("");
    if (searchParams.has("area")) {
      const next = new URLSearchParams(searchParams);
      next.delete("area");
      setSearchParams(next, { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">Bengaluru cost guide{sample && " · Sample prices"}</p>
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">Cost of living by neighborhood</h1>
        <p className="text-muted-foreground">Compare local prices, from a 1BHK in Indiranagar to a masala dosa in Jayanagar</p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <NeighborhoodSelector areas={areas} selectedArea={area} onSelectArea={setSelectedArea} />
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input type="search" aria-label="Search prices by item or category" placeholder="Search by item or category"
            className="bg-card pl-9" value={search} onChange={event => setSearch(event.target.value)} />
        </div>
        {(area !== "All Areas" || search) && (
          <Button variant="ghost" onClick={reset}>Clear filters</Button>
        )}
      </div>

      <dl aria-live="polite" className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">
        <StatCard title="1BHK rent (median/avg)" value={rent === null ? null : formatInr(rent)} unit="/ month" />
        <StatCard title="2BHK rent (median/avg)" value={rent2bhk === null ? null : formatInr(rent2bhk)} unit="/ month" />
        <StatCard title="Matching prices" value={filtered.length} unit={`of ${items.length}`} />
        <StatCard title="Categories" value={new Set(filtered.map(item => item.category)).size} />
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <CostDistributionChart items={filtered} />
        <section id="contribute" className="scroll-mt-20 rounded-xl border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-medium">Contribute a price</h2>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">What did you pay in your neighborhood?</p>
          <ContributeForm onDataAdded={refetch} defaultArea={urlArea || (area !== "All Areas" ? area : "")} />
        </section>
      </div>

      <RecentContributions items={filtered} />
    </div>
  );
}
