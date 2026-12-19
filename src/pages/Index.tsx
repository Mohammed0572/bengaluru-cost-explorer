import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Loader2, Search } from "lucide-react";
import { LocalGuide } from "@/components/dashboard/LocalGuide";
import { AreaFinder } from "@/components/dashboard/AreaFinder";
import { buildGuides, medianRent } from "@/lib/neighbourhoods";
import { rankNeighborhoodsByBudget } from "@/lib/affordability";
import { CostDistributionChart } from "@/components/dashboard/CostDistributionChart";
import { RecentContributions } from "@/components/dashboard/RecentContributions";
import { NeighborhoodSelector } from "@/components/dashboard/NeighborhoodSelector";
import { CategoryFilterCards } from "@/components/dashboard/CategoryFilterCards";
import { VoiceSearchButton } from "@/components/dashboard/VoiceSearchButton";
import { ContributeForm } from "@/components/ContributeForm";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { CostItem } from "@/lib/mock-data";
import { useCostData } from "@/hooks/use-cost-data";
import { useLanguage } from "@/lib/i18n-context";
import { filterPrices, latestCostSnapshots } from "@/lib/prices";

export default function Index() {
  const { items: rawItems, loading, sample, refetch } = useCostData();
  const { t } = useLanguage();
  const items = useMemo(() => latestCostSnapshots(rawItems), [rawItems]);
  const [searchParams, setSearchParams] = useSearchParams();
  const urlArea = searchParams.get("area") ?? "";
  const { hash } = useLocation();
  const { guides, reference, referenceCount } = useMemo(() => {
    const rents = (housing: string) => rankNeighborhoodsByBudget(items, {
      housing, maxMonthlyBudget: 0, includeEssentials: false,
    });
    const one = rents("1BHK Rent");
    return {
      guides: buildGuides(items, one, rents("2BHK Rent")),
      reference: medianRent(one),
      referenceCount: one.length,
    };
  }, [items]);
  const guide = guides.find(g => g.name === urlArea);
  const area = guide?.name ?? "All Areas";
  useEffect(() => {
    if (loading) return;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [loading, area, hash]);
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">{t("loadingPrices")}</p>
      </div>
    );
  }

  const select = (name: string) => {
    const next = new URLSearchParams(searchParams);
    if (name === "All Areas") next.delete("area");
    else next.set("area", name);
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <div hidden={Boolean(guide)}>
        <AreaFinder guides={guides} sample={sample} />
      </div>
      {guide && <LocalGuide guide={guide} guides={guides} sample={sample} reference={reference} referenceCount={referenceCount} onChange={select} />}
      <PriceExplorer key={area} items={items} area={area} areas={guides.map(g => g.name).sort()} select={select} refetch={refetch} />
    </div>
  );
}

function PriceExplorer({ items, area, areas, select, refetch }: {
  items: CostItem[];
  area: string;
  areas: string[];
  select: (name: string) => void;
  refetch: () => void;
}) {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const areaItems = filterPrices(items, area, "");
  const searched = filterPrices(items, area, search);
  const filtered = selectedCategory === "All"
    ? searched
    : searched.filter((item) => item.category === selectedCategory);
  const hasFilters = selectedCategory !== "All" || Boolean(search);
  const reset = () => {
    setSelectedCategory("All");
    setSearch("");
  };
  return (
    <>
      <div id="prices" className="flex scroll-mt-24 flex-wrap items-center justify-between gap-3 border-t pt-7">
        <h2 className="text-2xl font-[570]">{t("prices")}</h2>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {t("statMatching")} · {filtered.length} {t("ofTotal")} {areaItems.length}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <NeighborhoodSelector areas={areas} selectedArea={area} onSelectArea={select} />
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label={t("searchAria")}
            placeholder={t("searchPlaceholder")}
            className="bg-card pl-9 pr-11"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <VoiceSearchButton
            onTranscript={setSearch}
            className="absolute right-1.5 top-1"
          />
        </div>
        {hasFilters && (
          <Button variant="ghost" onClick={reset}>{t("clearFilters")}</Button>
        )}
      </div>

      <CategoryFilterCards
        items={areaItems}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <CostDistributionChart items={filtered} />
        <section id="contribute" className="scroll-mt-24 rounded-xl bg-muted/50 p-5 sm:p-6">
          <h2 className="text-lg font-medium">{t("contributeTitle")}</h2>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">{t("contributeSubtitle")}</p>
          <ContributeForm onDataAdded={refetch} defaultArea={area === "All Areas" ? "" : area} />
        </section>
      </div>

      <RecentContributions items={filtered} />
      <p className="text-xs text-muted-foreground">
        <a className="underline" href="https://rentwise.devshipit.com">RentWise Bangalore Rent Index</a> · CC BY 4.0 · Neighbourhood summaries use the latest available records.
      </p>
    </>
  );
}
