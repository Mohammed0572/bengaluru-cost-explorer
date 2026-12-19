import type { CostItem } from "@/lib/mock-data";
import { formatInr, priceUnit } from "@/lib/prices";

export const RecentContributions = ({ items }: { items: CostItem[] }) => (
  <section className="rounded-xl border bg-card p-5 sm:p-6">
    <h2 className="text-lg font-medium">Recent contributions</h2>
    {items.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No matching contributions</p>}
    <ul className="mt-3 divide-y">
      {items.slice(0, 10).map(item => (
        <li key={item.id} className="grid grid-cols-[1fr_auto] items-center gap-3 py-4 last:pb-0">
          <div className="min-w-0 break-words">
            <h3 className="font-medium">{item.item}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{item.area} · {item.category}</p>
          </div>
          <div className="flex flex-col text-right sm:flex-row sm:items-baseline sm:gap-2">
            <span className="font-medium tabular-nums">{formatInr(item.avg_price)}</span>
            <span className="w-20 break-words text-sm text-muted-foreground sm:text-left">/ {priceUnit(item.unit)}</span>
          </div>
        </li>
      ))}
    </ul>
  </section>
);
