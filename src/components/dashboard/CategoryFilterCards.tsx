import { Car, Dumbbell, Film, HeartPulse, Home, Layers, Utensils, Zap } from "lucide-react";
import type { CostItem } from "@/lib/mock-data";
import { useLanguage, type MessageKey } from "@/lib/i18n-context";
import { cn } from "@/lib/utils";

const CATEGORY_META: Record<string, { icon: typeof Layers; labelKey: MessageKey }> = {
  All: { icon: Layers, labelKey: "catAll" },
  Housing: { icon: Home, labelKey: "catHousing" },
  Food: { icon: Utensils, labelKey: "catFood" },
  Transportation: { icon: Car, labelKey: "catTransportation" },
  Utilities: { icon: Zap, labelKey: "catUtilities" },
  Entertainment: { icon: Film, labelKey: "catEntertainment" },
  "Fitness & Lifestyle": { icon: Dumbbell, labelKey: "catFitness" },
  Healthcare: { icon: HeartPulse, labelKey: "catHealthcare" },
};

const PREFERRED_ORDER = [
  "Housing",
  "Food",
  "Transportation",
  "Utilities",
  "Entertainment",
  "Fitness & Lifestyle",
  "Healthcare",
];

export function CategoryFilterCards({
  items,
  selectedCategory,
  onSelectCategory,
}: {
  items: CostItem[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}) {
  const { t } = useLanguage();

  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  }

  const orderedCategories = [
    ...PREFERRED_ORDER.filter((cat) => (counts.get(cat) ?? 0) > 0),
    ...[...counts.keys()].filter((cat) => !PREFERRED_ORDER.includes(cat)).sort((a, b) => a.localeCompare(b)),
  ];

  const tiles = [
    { value: "All", count: items.length },
    ...orderedCategories.map((cat) => ({ value: cat, count: counts.get(cat) ?? 0 })),
  ];

  return (
    <div
      role="group"
      aria-label={t("filterByCategory")}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8"
    >
      {tiles.map(({ value, count }) => {
        const meta = CATEGORY_META[value];
        const Icon = meta?.icon ?? Layers;
        const label = meta ? t(meta.labelKey) : value;
        const isSelected = selectedCategory === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectCategory(value)}
            className={cn(
              "flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3.5 text-center transition-colors",
              isSelected
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/50",
            )}
          >
            <Icon className={cn("size-4", isSelected ? "text-primary" : "text-muted-foreground")} />
            <span className="text-xs font-medium leading-snug [overflow-wrap:anywhere]">{label}</span>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {count} {count === 1 ? t("itemUnit") : t("itemsUnit")}
            </span>
          </button>
        );
      })}
    </div>
  );
}
