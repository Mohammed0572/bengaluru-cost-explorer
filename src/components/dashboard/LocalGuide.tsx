import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchRestaurants } from "@/lib/market-data";
import { ArrowLeft, ArrowRight, Coffee, MapPin, TrainFront, Utensils } from "lucide-react";
import { useLanguage } from "@/lib/i18n-context";
import { formatInr } from "@/lib/prices";
import type { Guide } from "@/lib/neighbourhoods";
import { NeighborhoodSelector } from "./NeighborhoodSelector";
import { StreetScene } from "./StreetScene";
import { BudgetCheck } from "./BudgetCheck";
import { DiningSkeleton } from "@/components/LoadingSkeleton";

interface GuideProps {
  guide: Guide;
  guides: Guide[];
  reference: number | null;
  referenceCount: number;
  sample?: boolean;
  onChange: (name: string) => void;
}

export function LocalGuide({ guide, guides, reference, referenceCount, sample, onChange }: GuideProps) {
  const { t, lang, label } = useLanguage();
  const { profile, name, one, two, metro } = guide;
  const kn = lang === "kn";
  const rent = one ?? two;
  const gap = one && reference != null ? one.rentMedian - reference : null;
  const query = "?area=" + encodeURIComponent(name);
  const { data: listings, isLoading } = useQuery({
    queryKey: ["guide-restaurants", name],
    enabled: !profile,
    queryFn: () => fetchRestaurants(name, 2),
    staleTime: 300_000,
  });
  const places = profile?.places ?? listings?.map(row => [row.name, row.cuisines, row.cost_for_two] as const);
  return (
    <section>
      <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-[5%]">
        <div className="min-w-0">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
            <MapPin size={18} />{profile && label(profile.zone)} {t("bengaluru")}{sample && t("sampleSuffix")}
          </p>
          <h1 className="text-[clamp(2rem,4.7vw,4.125rem)] leading-[1.15] font-[570]">
            {t("living")}
            <NeighborhoodSelector headline areas={guides.map(g => g.name).sort()} selectedArea={name} onSelectArea={onChange} />
          </h1>
          <p className="mt-4 max-w-[49ch] text-muted-foreground lg:text-lg">{kn && profile ? profile.kannada : lang === "en" && profile ? profile.intro : guide.summary.split(" · ").map(label).join(" · ")}</p>
          {metro && <p className={`mt-5 flex w-fit items-center gap-2 rounded-md bg-muted px-3 py-1.5 text-sm font-semibold ${metro === "Purple" ? "text-chart-2" : "text-chart-3"}`}>
            <TrainFront size={18} />{t("nammaMetro")} · {label(metro + " Line")}
          </p>}
        </div>
        <div className="overflow-hidden rounded-2xl"><StreetScene variant={guide.variant} metro={metro} /></div>
      </div>
      <div className="mt-8 grid items-start gap-7 border-t pt-8 lg:grid-cols-[1.12fr_1fr] lg:gap-[5%]">
        <div>
          <h2 className="mb-2 text-2xl font-[570]">{t("places")}</h2>
          {places?.map(([place, detail, price], index) => (
            <div key={place + index} className="flex items-center gap-3 border-b py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-chart-2">
                {index ? <Utensils size={19} /> : <Coffee size={19} />}
              </span>
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <p className="font-semibold">{place}</p>
                <p className="text-sm text-muted-foreground">{detail.split(" · ").map(label).join(" · ")}</p>
              </div>
              <div className="text-right"><p className="font-semibold">{formatInr(price)}</p><p className="text-sm text-muted-foreground">{t("forTwo")}</p></div>
            </div>
          ))}
          {isLoading && <DiningSkeleton />}
          {places?.length ? <p className="mt-3 text-xs text-muted-foreground">{t("menuNote")}</p>
            : !isLoading && <p className="my-4 text-muted-foreground">{t("noDining")}</p>}
          <div className="mt-5 flex flex-wrap gap-5 text-sm font-semibold text-primary">
            <Link className="flex items-center gap-2" to={"/restaurants?area=" + encodeURIComponent(name === "Halasuru" ? "Ulsoor" : name)}>{t("navRestaurants")} <ArrowRight size={17} /></Link>
            <Link to={"/area-battle?a=" + encodeURIComponent(name)}>{t("navCompare")}</Link>
            <a href="#prices">{t("prices")}</a>
          </div>
        </div>
        <section className="grid gap-3 rounded-2xl border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-[570]">{one || !two ? "1BHK" : "2BHK"} {t("rent")}</h2>
            {gap != null && <span className="rounded-md bg-primary/10 px-2 py-1 text-sm font-semibold text-primary">
              {gap === 0 ? t("atTheMedian") : formatInr(Math.abs(gap)) + " " + t(gap > 0 ? "aboveMedian" : "belowMedian")}
            </span>}
          </div>
          {rent ? (
            <div>
              <p className="flex flex-wrap items-baseline gap-2"><strong className="font-display text-4xl font-[550] tracking-tight md:text-[2.65rem]">{formatInr(rent.rentMedian)}</strong>
                <span className="text-sm text-muted-foreground">/ {t("month")}</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {[t(rent.isMedian ? "medianRent" : "averageSingle"), rent.sampleSize != null && "n=" + rent.sampleSize, rent.thinSample && t("rentSample"), rent.observedAt].filter(Boolean).join(" · ")}
              </p>
              {one && reference != null && <p className="mt-1 text-xs text-muted-foreground">{t("reference").replace("{count}", String(referenceCount))} · {formatInr(reference)}</p>}
            </div>
          ) : <p>{t("noRent")}</p>}
          {one && two && <p className="flex justify-between gap-2 border-y py-3"><span>2BHK {t("rent")}</span><strong>{formatInr(two.rentMedian)} / {t("month")}{two.thinSample && " · " + t("rentSample")}</strong></p>}
          {!one && two && <p className="text-sm text-muted-foreground">1BHK · {t("noRent")}</p>}
          <BudgetCheck key={name} initial={guide} guides={guides} sample={sample} />
        </section>
      </div>
      <div className="mt-7 flex flex-wrap justify-between gap-3 text-sm font-semibold">
        <Link className="flex items-center gap-2 hover:text-primary" to="/"><ArrowLeft size={18} />{t("allAreas")}</Link>
        <Link className="flex items-center gap-2 hover:text-primary" to={"/explore" + query + (two && !one ? "&housing=2BHK+Rent" : "")}>
          {t("viewOnRentMap")}<ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
