import type { CostItem } from "./mock-data";

export const formatInr = (price: number) => `₹${Math.round(price).toLocaleString("en-IN")}`;

export function priceUnit(unit: string | null) {
  const name = (unit ?? "").trim().toLowerCase().replace(/^₹?\s*(?:\/|per\s+)\s*/, "");
  if (name === "litre") return "liter";
  if (/^(month|monthly|mo)$/.test(name)) return "month";
  return name && name !== "₹" ? name : "unit";
}

export function neighborhoods(items: CostItem[]) {
  return [...new Set(items.map(item => item.area))]
    .filter(area => area && area !== "All Areas")
    .sort((a, b) => a.localeCompare(b));
}

function searchKey(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ").replace(/(\d) bhk\b/g, "$1bhk");
}

export function filterPrices(items: CostItem[], area: string, search: string) {
  const query = searchKey(search);
  return items.filter(item =>
    (area === "All Areas" || item.area === area) &&
    [item.item, item.category].some(text => searchKey(text).includes(query))
  );
}

export function meanPrice(items: CostItem[]) {
  if (!items.length) return null;
  return items.reduce((sum, item) => sum + item.avg_price, 0) / items.length;
}

function housingKey(value: string) {
  return searchKey(value).replace(/^rent | rent$/g, "");
}

export function budgetPrice(items: CostItem[], area: string, category: string, name: string, unit: string) {
  const matching = items.filter(item =>
    item.category === category && priceUnit(item.unit) === unit &&
    (category === "Housing" ? housingKey(item.item) === housingKey(name) : searchKey(item.item).includes(searchKey(name)))
  );
  return meanPrice(matching.filter(item => item.area === area))
    ?? meanPrice(matching.filter(item => item.area === "All Areas"))
    ?? meanPrice(matching);
}

export function housingAverages(items: CostItem[]) {
  const housing = items.filter(item => item.category === "Housing" && priceUnit(item.unit) === "month");
  const rent = housing.filter(item => housingKey(item.item) === "1bhk");
  return { housing: meanPrice(housing), rent: meanPrice(rent) };
}

// A cup, a meal and a month's rent must never contribute to the same mean.
export function categoryPrices(items: CostItem[], unit: string) {
  const matching = items.filter(item => priceUnit(item.unit) === unit);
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
