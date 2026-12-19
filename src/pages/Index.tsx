import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Search } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { CostDistributionChart } from "@/components/dashboard/CostDistributionChart";
import { RecentContributions } from "@/components/dashboard/RecentContributions";
import { NeighborhoodSelector } from "@/components/dashboard/NeighborhoodSelector";
import { CategoryFilterCards } from "@/components/dashboard/CategoryFilterCards";
import { VoiceSearchButton } from "@/components/dashboard/VoiceSearchButton";
import { ContributeForm } from "@/components/ContributeForm";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCostData } from "@/hooks/use-cost-data";
import { useLanguage } from "@/lib/i18n-context";
import { filterPrices, formatInr, housingAverages, latestCostSnapshots, neighborhoods } from "@/lib/prices";

export default function Index() {
  const { items: rawItems, loading, sample, refetch } = useCostData();
  const { t } = useLanguage();
  const items = useMemo(() => latestCostSnapshots(rawItems), [rawItems]);
  const [searchParams, setSearchParams] = useSearchParams();
  const urlArea = searchParams.get("area") ?? "";
  const [selectedArea, setSelectedArea] = useState(urlArea || "All Areas");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">{t("loadingPrices")}</p>
      </div>
    );
  }

  const areas = neighborhoods(items);
  const area = areas.includes(selectedArea) ? selectedArea : "All Areas";
  const areaItems = filterPrices(items, area, "");
  const searched = filterPrices(items, area, search);
  const filtered = selectedCategory === "All"
    ? searched
    : searched.filter((item) => item.category === selectedCategory);
  const { rent, rent2bhk } = housingAverages(filtered);
  const hasFilters = area !== "All Areas" || selectedCategory !== "All" || Boolean(search);

  const reset = () => {
    setSelectedArea("All Areas");
    setSelectedCategory("All");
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
        <p className="text-sm font-medium text-primary">
          {t("guideLabel")}{sample && t("sampleSuffix")}
        </p>
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">{t("heroTitle")}</h1>
        <p className="text-muted-foreground">{t("heroSubtitle")}</p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <NeighborhoodSelector areas={areas} selectedArea={area} onSelectArea={setSelectedArea} />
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

      <dl aria-live="polite" className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">
        <StatCard title={t("stat1Bhk")} value={rent === null ? null : formatInr(rent)} unit="/ month" />
        <StatCard title={t("stat2Bhk")} value={rent2bhk === null ? null : formatInr(rent2bhk)} unit="/ month" />
        <StatCard title={t("statMatching")} value={filtered.length} unit={`${t("ofTotal")} ${items.length}`} />
        <StatCard title={t("statCategories")} value={new Set(filtered.map((item) => item.category)).size} />
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <CostDistributionChart items={filtered} />
        <section id="contribute" className="scroll-mt-20 rounded-xl border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-medium">{t("contributeTitle")}</h2>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">{t("contributeSubtitle")}</p>
          <ContributeForm onDataAdded={refetch} defaultArea={urlArea || (area !== "All Areas" ? area : "")} />
        </section>
      </div>

      <RecentContributions items={filtered} />
    </div>
  );
}
