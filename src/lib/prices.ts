import type { CostItem } from "./mock-data";

export const formatInr = (price: number) => `₹${Math.round(price).toLocaleString("en-IN")}`;

export function priceUnit(unit: string | null) {
  const name = (unit ?? "").trim().toLowerCase().replace(/^₹?\s*(?:\/|per\s+)\s*/, "");
  if (name === "litre") return "liter";
  if (/^(month|monthly|mo)$/.test(name)) return "month";
  return name && name !== "₹" ? name : "unit";
}

export function representativePrice(item: Pick<CostItem, "avg_price" | "median_price">): number | null {
  if (item.median_price != null && Number.isFinite(Number(item.median_price))) {
    return Number(item.median_price);
  }
  if (item.avg_price != null && Number.isFinite(Number(item.avg_price))) {
    return Number(item.avg_price);
  }
  return null;
}

export function isMedianPrice(item: Pick<CostItem, "median_price">): boolean {
  return item.median_price != null && Number.isFinite(Number(item.median_price));
}

export function neighborhoods(items: CostItem[]) {
  return [...new Set(items.map(item => item.area))]
    .filter(area => area && area !== "All Areas")
    .sort((a, b) => a.localeCompare(b));
}

function searchKey(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ").replace(/(\d) bhk\b/g, "$1bhk").replace(/(\d) rk\b/g, "$1rk");
}

export function housingConfigKey(value: string) {
  return searchKey(value).replace(/^rent | rent$/g, "");
}

/**
 * Deduplicates dated snapshot rows by (area, category, item, unit, source),
 * retaining only the latest observed_at row while preserving all undated rows.
 */
export function latestCostSnapshots(items: CostItem[]): CostItem[] {
  const dated = new Map<string, CostItem>();
  const undated: CostItem[] = [];

  for (const item of items) {
    if (!item.observed_at) {
      undated.push(item);
      continue;
    }
    const key = [
      (item.area ?? "").trim().toLowerCase(),
      (item.category ?? "").trim().toLowerCase(),
      (item.item ?? "").trim().toLowerCase(),
      priceUnit(item.unit),
      (item.source ?? "").trim().toLowerCase(),
    ].join("\u0000");

    const existing = dated.get(key);
    if (!existing || item.observed_at > (existing.observed_at ?? "")) {
      dated.set(key, item);
    }
  }

  return [...dated.values(), ...undated].sort((a, b) =>
    (b.observed_at ?? b.created_at ?? "").localeCompare(a.observed_at ?? a.created_at ?? ""),
  );
}

export function filterPrices(items: CostItem[], area: string, search: string, label?: (text: string) => string) {
  const query = searchKey(search);
  return items.filter(item =>
    (area === "All Areas" || item.area === area) &&
    [item.item, item.category].some(text => searchKey(text).includes(query) || (label && searchKey(label(text)).includes(query)))
  );
}

export function meanPrice(items: CostItem[]) {
  const values = items
    .map((item) => representativePrice(item))
    .filter((value): value is number => value !== null);
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function budgetPrice(items: CostItem[], area: string, category: string, name: string, unit: string) {
  const current = latestCostSnapshots(items);
  const matching = current.filter(item =>
    item.category === category && priceUnit(item.unit) === unit &&
    (category === "Housing" ? housingConfigKey(item.item) === housingConfigKey(name) : searchKey(item.item).includes(searchKey(name)))
  );
  return meanPrice(matching.filter(item => item.area === area))
    ?? meanPrice(matching.filter(item => item.area === "All Areas"))
    ?? meanPrice(matching);
}

/**
 * Computes monthly housing rent summaries strictly separated by configuration
 * (1RK, 1BHK, 2BHK, 3BHK, 4BHK, PG) from the latest snapshots so distinct BHK
 * tiers are never mixed into a single misleading average.
 */
export function housingAverages(items: CostItem[]) {
  const current = latestCostSnapshots(items);
  const housing = current.filter(item => item.category === "Housing" && priceUnit(item.unit) === "month");
  const groups = new Map<string, CostItem[]>();
  for (const item of housing) {
    const key = housingConfigKey(item.item);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  const byConfig: Record<string, number> = {};
  for (const [key, group] of groups.entries()) {
    const price = meanPrice(group);
    if (price !== null) byConfig[key] = price;
  }
  return {
    rent: byConfig["1bhk"] ?? null,
    rent2bhk: byConfig["2bhk"] ?? null,
    byConfig,
  };
}

// A cup, a meal and a month's rent must never contribute to the same mean.
export function categoryPrices(items: CostItem[], unit: string) {
  const current = latestCostSnapshots(items);
  const matching = current.filter(item => priceUnit(item.unit) === unit);
  const groups = new Map<string, CostItem[]>();
  for (const item of matching) {
    const group = groups.get(item.category) ?? [];
    group.push(item);
    groups.set(item.category, group);
  }
  const rows = [...groups].map(([name, group]) => ({
    name, count: group.length, price: meanPrice(group)!,
  })).sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  return { rows, count: matching.length, average: meanPrice(matching) };
}

/**
 * Like categoryPrices, but splits monthly Housing entries by configuration
 * (e.g. "Housing · 1BHK Rent", "Housing · 2BHK Rent") so BHK tiers never merge.
 */
export function categoryPricesSeparated(items: CostItem[], unit: string) {
  const current = latestCostSnapshots(items);
  const matching = current.filter(item => priceUnit(item.unit) === unit);
  const groups = new Map<string, CostItem[]>();
  for (const item of matching) {
    const label = item.category === "Housing" && unit === "month"
      ? `Housing · ${item.item}`
      : item.category;
    const group = groups.get(label) ?? [];
    group.push(item);
    groups.set(label, group);
  }
  const rows = [...groups].map(([name, group]) => ({
    name,
    count: group.length,
    price: meanPrice(group)!,
    hasMedian: group.some((entry) => isMedianPrice(entry)),
  })).sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  const hasMixedHousing = matching.some((item) => item.category === "Housing" && unit === "month");
  return { rows, count: matching.length, average: hasMixedHousing ? null : meanPrice(matching) };
}
