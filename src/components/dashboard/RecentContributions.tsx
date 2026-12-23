import { useLanguage } from "@/lib/i18n-context";
import type { CostItem } from "@/lib/mock-data";
import { formatInr, isMedianPrice, priceUnit, representativePrice } from "@/lib/prices";

function shortSource(source: string | null | undefined): string | null {
  if (!source) return null;
  if (source.startsWith("RentWise")) return "RentWise (CC BY 4.0)";
  if (source === "seed") return "Seed baseline";
  if (source === "crowdsourced") return "Community contribution";
  return source;
}

function formatObservedDate(lang: string, value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat(`${lang}-IN`, { day: "numeric", month: "short", year: "numeric" }).format(parsed);
}

function formatSpread(item: CostItem, range: string): string | null {
  if (item.p25_price != null && item.p75_price != null && item.p25_price !== item.p75_price) {
    return `IQR (p25–p75) ${formatInr(item.p25_price)}–${formatInr(item.p75_price)}`;
  }
  if (item.min_price != null && item.max_price != null && (item.min_price > 0 || item.max_price > 0) && item.min_price !== item.max_price) {
    return `${range} ${formatInr(item.min_price)}–${formatInr(item.max_price)}`;
  }
  return null;
}

export const RecentContributions = ({ items }: { items: CostItem[] }) => {
  const { t, label, lang } = useLanguage();
  return (
    <section className="rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-medium">{t("recentPrices")}</h2>
        <p className="text-xs text-muted-foreground">{t("latestSnapshotsAndCommunityContributions")}</p>
      </div>
      {items.length === 0 && <p className="mt-4 text-sm text-muted-foreground">{t("noMatchingPrices")}</p>}
      <ul className="mt-3 divide-y">
        {items.slice(0, 10).map((item) => {
          const displayPrice = representativePrice(item);
          if (displayPrice === null) return null;
          const median = isMedianPrice(item);
          const sourceLabel = shortSource(item.source);
          const observedLabel = formatObservedDate(lang, item.observed_at);
          const spreadLabel = formatSpread(item, t("range"));
          const isThinSample = item.sample_size != null && item.sample_size < 5;
          const typeLabel = item.price_type
            ? item.price_type.charAt(0).toUpperCase() + item.price_type.slice(1)
            : item.source === "seed"
              ? "Baseline"
              : null;

          return (
            <li key={item.id} className="grid grid-cols-[1fr_auto] items-center gap-3 py-4 last:pb-0">
              <div className="min-w-0 break-words">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium">{label(item.item)}</h3>
                  {typeLabel && (
                    <span className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {label(typeLabel)}
                    </span>
                  )}
                  {isThinSample && (
                    <span className="rounded border border-amber-600/40 bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-400">
                      {t("rentSample")} (n={item.sample_size})
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{label(item.area)} · {label(item.category)}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {[
                    sourceLabel && label(sourceLabel),
                    observedLabel ?? t("undated"),
                    spreadLabel,
                    item.sample_size != null && !isThinSample && `n=${item.sample_size}`,
                  ].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="text-right">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                  <span className="font-medium tabular-nums">{formatInr(displayPrice)}</span>
                  <span className="w-20 break-words text-sm text-muted-foreground sm:text-left">/ {label(priceUnit(item.unit))}</span>
                </div>
                <p className="text-[11px] text-muted-foreground">{t(median ? "median" : "averageSingle")}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
