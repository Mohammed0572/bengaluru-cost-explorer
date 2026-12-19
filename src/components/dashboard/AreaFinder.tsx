import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Compass, MapPin, Search, TrainFront } from "lucide-react";
import { useLanguage } from "@/lib/i18n-context";
import { filterGuides, type Guide, type GuideFilter } from "@/lib/neighbourhoods";
import { formatInr } from "@/lib/prices";
import { StreetScene } from "./StreetScene";
import { BudgetCheck } from "./BudgetCheck";

export function AreaFinder({ guides, sample }: { guides: Guide[]; sample?: boolean }) {
  const { t, lang } = useLanguage();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<GuideFilter>("all");
  const [count, setCount] = useState(6);
  const matches = filterGuides(guides, filter, search);
  const filters: [GuideFilter, string][] = [
    ["all", t("catAll") + (lang === "en" ? " areas" : "")],
    ["rent", "1BHK " + t("upTo") + " ₹15,000"],
    ["Purple", "Purple Line"], ["Green", "Green Line"],
    ["meal", t("meal") + " " + t("upTo") + " ₹300"],
  ];
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
            <Compass size={19} />{t("areasLabel")}{sample && t("sampleSuffix")}
          </p>
          <h1 className="text-[clamp(2rem,3.7vw,3.125rem)] leading-tight font-[570]">{t("finderTitle")}</h1>
        </div>
        <BudgetCheck guides={guides} sample={sample} />
      </div>
      <div className="my-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {filters.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={filter === key}
              onClick={() => { setFilter(key); setCount(6); }}
              className="rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors hover:border-primary aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background">
              {label}
            </button>
          ))}
        </div>
        <label className="flex h-10 w-full items-center gap-2 rounded-full border bg-card px-3 text-muted-foreground sm:w-60">
          <Search size={17} />
          <input className="min-w-0 flex-1 text-sm text-foreground" type="search" value={search}
            onChange={event => { setSearch(event.target.value); setCount(6); }}
            aria-label={t("findArea")} placeholder={t("findArea")} />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
        {matches.slice(0, count).map(guide => {
          const rent = guide.one ?? guide.two;
          return (
            <Link key={guide.name} to={`/?area=${encodeURIComponent(guide.name)}`}
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card transition-colors hover:border-primary">
              <StreetScene variant={guide.variant} metro={guide.metro} />
              <div className="flex flex-1 flex-col p-5">
                <h2 className="flex items-center justify-between gap-2 text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-[570] [overflow-wrap:anywhere] group-hover:text-primary">
                  {guide.name}<ArrowUpRight className="size-5 shrink-0" />
                </h2>
                <p className="mt-3 mb-2 min-h-12 flex-1 text-muted-foreground">{lang === "kn" && guide.profile ? guide.profile.kannada : guide.summary}</p>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  {guide.metro ? <TrainFront size={18} /> : <MapPin size={18} />}
                  {[guide.metro && guide.metro + " Line", guide.profile?.zone ?? "Bengaluru"].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t pt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{guide.one || !guide.two ? "1BHK" : "2BHK"} / {t("month")}</p>
                    <span className="text-lg font-semibold">{rent ? formatInr(rent.rentMedian) : "—"}{rent?.thinSample && "*"}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{guide.meal != null ? t("meal") + (guide.profile && lang === "en" ? " from" : "") : t("statCategories")}</p>
                    <span className="text-lg font-semibold">{guide.meal != null ? formatInr(guide.meal) : guide.categories.length}</span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      {matches.length === 0 && <div role="status" className="py-10 text-center">
        <p>{t("noAreas")}</p>
        <button className="mt-2 text-primary underline" onClick={() => { setSearch(""); setFilter("all"); }}>{t("clearFilters")}</button>
      </div>}
      {matches.length > count && (
        <button className="mx-auto mt-6 block rounded-full border px-5 py-2 font-semibold hover:border-primary" onClick={() => setCount(count + 6)}>
          {t("more")} ({matches.length - count})
        </button>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        {lang === "kn" ? "* ಐದಕ್ಕಿಂತ ಕಡಿಮೆ ಮಾದರಿಗಳು. — ಸ್ಥಳೀಯ ಬಾಡಿಗೆ ಮಾಹಿತಿ ಇಲ್ಲ." : "* Fewer than five observations. A dash means no local 1BHK or 2BHK rent. Meal prices are examples from the listed restaurants or local dining data."}
      </p>
    </section>
  );
}
