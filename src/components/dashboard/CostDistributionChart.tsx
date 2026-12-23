import { useLanguage } from "@/lib/i18n-context";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CostItem } from "@/lib/mock-data";
import { categoryPricesSeparated, formatInr, priceUnit } from "@/lib/prices";

export function CostDistributionChart({ items }: { items: CostItem[] }) {
  const { t, label, lang } = useLanguage();
  const [selection, setSelection] = useState("month");
  const units = [...new Set(items.map(item => priceUnit(item.unit)))].sort();
  const unit = units.includes(selection) ? selection : units.includes("month") ? "month" : units[0];
  const { rows, count, average } = categoryPricesSeparated(items, unit);
  const highest = rows[0]?.price || 1;

  return (
    <section className="min-w-0 rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-medium">{t("pricesByCategory")}</h2>
        {units.length > 0 && (
          <Select value={unit} onValueChange={setSelection}>
            <SelectTrigger aria-label={t("priceUnit")} className="h-9 w-auto max-w-full gap-3">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {units.map(name => <SelectItem key={name} value={name}>{lang === "en" ? "Per " : ""}{label(name)}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="py-8 text-sm text-muted-foreground">{t("noPrices")}</p>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            {count} · {label(unit)} · {t("chartHint")}
          </p>
          <ol className="space-y-5 py-6">
            {rows.map(({ name, price, count, hasMedian }, index) => (
              <li key={name}>
                <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 break-words">
                    {name.split(" · ").map(label).join(" · ")}{" "}
                    <span className="ml-1 text-xs text-muted-foreground">
                      ({count}{hasMedian ? " · " + t("median") : ""})
                    </span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">{formatInr(price)}</span>
                </div>
                <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-sm bg-muted">
                  <div
                    className={index === 0 ? "h-full bg-chart-1" : "h-full bg-chart-2/60"}
                    style={{ width: `${100 * price / highest}%` }}
                  />
                </div>
              </li>
            ))}
          </ol>
          {average !== null && rows.length > 1 && (
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-t pt-4 text-sm">
              <span className="text-muted-foreground">{t("average")} (n={count})</span>
              <span className="font-medium tabular-nums">{formatInr(average)} <span className="text-xs font-normal text-muted-foreground">/ {unit}</span></span>
            </div>
          )}
        </>
      )}
    </section>
  );
}
