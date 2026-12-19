import type { CostItem } from "@/lib/mock-data";
import { formatInr, priceUnit } from "@/lib/prices";

function shortSource(source: string | null | undefined): string | null {
  if (!source) return null;
  if (source.startsWith("RentWise")) return "RentWise (CC BY 4.0)";
  return source;
}

function formatObservedDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
}

function formatRange(item: CostItem): string | null {
  if (item.min_price == null || item.max_price == null) return null;
  if (item.min_price <= 0 && item.max_price <= 0) return null;
  if (item.min_price === item.max_price) return null;
  return `${formatInr(item.min_price)}–${formatInr(item.max_price)}`;
}

export const RecentContributions = ({ items }: { items: CostItem[] }) => (
  <section className="rounded-xl border bg-card p-5 sm:p-6">
    <h2 className="text-lg font-medium">Recent contributions</h2>
    {items.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No matching contributions</p>}
    <ul className="mt-3 divide-y">
      {items.slice(0, 10).map((item) => {
        const sourceLabel = shortSource(item.source);
        const observedLabel = formatObservedDate(item.observed_at);
        const rangeLabel = formatRange(item);
        const isThinSample = item.sample_size != null && item.sample_size < 5;
        const typeLabel = item.price_type
          ? item.price_type.charAt(0).toUpperCase() + item.price_type.slice(1)
          : null;

        return (
          <li key={item.id} className="grid grid-cols-[1fr_auto] items-center gap-3 py-4 last:pb-0">
            <div className="min-w-0 break-words">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-medium">{item.item}</h3>
                {typeLabel && (
                  <span className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {typeLabel}
                  </span>
                )}
                {isThinSample && (
                  <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-400">
                    Thin sample (n={item.sample_size})
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{item.area} · {item.category}</p>
              {(sourceLabel || observedLabel || rangeLabel || (item.sample_size != null && !isThinSample)) && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {[
                    sourceLabel,
                    observedLabel && `as of ${observedLabel}`,
                    rangeLabel && `IQR ${rangeLabel}`,
                    item.sample_size != null && !isThinSample && `n=${item.sample_size}`,
                  ].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
            <div className="flex flex-col text-right sm:flex-row sm:items-baseline sm:gap-2">
              <span className="font-medium tabular-nums">{formatInr(item.median_price ?? item.avg_price)}</span>
              <span className="w-20 break-words text-sm text-muted-foreground sm:text-left">/ {priceUnit(item.unit)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  </section>
);
