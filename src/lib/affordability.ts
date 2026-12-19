import type { CostItem } from "./mock-data";
import { budgetPrice, priceUnit } from "./prices";

export type AffordabilityStatus = "fits" | "stretch" | "over";

export interface NeighborhoodBudgetRank {
  area: string;
  rentMedian: number;
  rentP25: number | null;
  rentP75: number | null;
  essentialsEstimate: number;
  estimatedTotal: number;
  headroom: number;
  sampleSize: number | null;
  observedAt: string | null;
  source: string | null;
  status: AffordabilityStatus;
  thinSample: boolean;
}

export interface BudgetRankOptions {
  maxMonthlyBudget: number;
  housing: string;
  minSampleSize?: number;
  includeEssentials?: boolean;
}

export interface PropertyEstimate {
  estimatedPrice: number;
  pricePerSqftMedian: number;
  pricePerSqftP25: number;
  pricePerSqftP75: number;
  estimatedLow: number;
  estimatedHigh: number;
  sampleSize: number;
  scope: "area_bhk" | "area" | "city_bhk";
}

function housingKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ").replace(/(\d) bhk\b/g, "$1bhk").replace(/^rent | rent$/g, "");
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

/**
 * Deduplicates dated snapshot rows by (area, category, item, unit, source),
 * retaining the latest observed_at row while preserving all undated crowdsourced rows.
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
      item.area.trim().toLowerCase(),
      item.category.trim().toLowerCase(),
      item.item.trim().toLowerCase(),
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

/**
 * Estimates baseline non-housing monthly costs (utilities, groceries/dining, transit)
 * for an area, falling back to citywide records when local ones are absent.
 */
export function estimateMonthlyEssentials(items: CostItem[], area: string, housing: string): number {
  const isPg = housingKey(housing).includes("pg");
  const utilities = isPg
    ? 0
    : (budgetPrice(items, area, "Utilities", "Electricity", "month") ?? 0) +
      (budgetPrice(items, area, "Utilities", "Internet", "month") ?? 0) +
      (budgetPrice(items, area, "Utilities", "Water", "month") ?? 0);
  const groceries = budgetPrice(items, area, "Food", "Groceries", "month") ?? 0;
  const transit = budgetPrice(items, area, "Transportation", "Metro", "month") ?? 0;
  return Math.round(utilities + groceries + transit);
}

/**
 * Ranks neighborhoods matching a housing choice against a target monthly budget.
 */
export function rankNeighborhoodsByBudget(
  items: CostItem[],
  { maxMonthlyBudget, housing, minSampleSize = 0, includeEssentials = true }: BudgetRankOptions,
): NeighborhoodBudgetRank[] {
  const latest = latestCostSnapshots(items);
  const targetKey = housingKey(housing);
  const byArea = new Map<string, CostItem[]>();

  for (const item of latest) {
    if (item.area === "All Areas") continue;
    if (item.category !== "Housing" || priceUnit(item.unit) !== "month") continue;
    if (housingKey(item.item) !== targetKey) continue;
    const list = byArea.get(item.area) ?? [];
    list.push(item);
    byArea.set(item.area, list);
  }

  const results: NeighborhoodBudgetRank[] = [];
  for (const [area, matches] of byArea.entries()) {
    // Prefer the most recent dated snapshot with sample metadata if multiple sources exist.
    const sorted = [...matches].sort((a, b) => {
      const dateDiff = (b.observed_at ?? "").localeCompare(a.observed_at ?? "");
      if (dateDiff !== 0) return dateDiff;
      return (b.sample_size ?? 0) - (a.sample_size ?? 0);
    });
    const preferred = sorted[0];
    const sampleSize = preferred.sample_size ?? null;
    if (minSampleSize > 0 && sampleSize != null && sampleSize < minSampleSize) {
      continue;
    }

    const prices = matches.map((m) => Number(m.median_price ?? m.avg_price)).sort((a, b) => a - b);
    const rentMedian = Math.round(preferred.median_price ?? percentile(prices, 0.5));
    const rentP25 = preferred.min_price != null && preferred.min_price > 0
      ? Math.round(preferred.min_price)
      : prices.length > 1 ? Math.round(percentile(prices, 0.25)) : null;
    const rentP75 = preferred.max_price != null && preferred.max_price > 0
      ? Math.round(preferred.max_price)
      : prices.length > 1 ? Math.round(percentile(prices, 0.75)) : null;

    const essentialsEstimate = includeEssentials ? estimateMonthlyEssentials(latest, area, housing) : 0;
    const estimatedTotal = rentMedian + essentialsEstimate;
    const headroom = maxMonthlyBudget - estimatedTotal;
    const status: AffordabilityStatus = headroom >= 0
      ? "fits"
      : estimatedTotal <= maxMonthlyBudget * 1.15
        ? "stretch"
        : "over";

    results.push({
      area,
      rentMedian,
      rentP25,
      rentP75,
      essentialsEstimate,
      estimatedTotal,
      headroom,
      sampleSize,
      observedAt: preferred.observed_at ?? null,
      source: preferred.source ?? null,
      status,
      thinSample: sampleSize != null && sampleSize < 5,
    });
  }

  return results.sort((a, b) => a.estimatedTotal - b.estimatedTotal || a.area.localeCompare(b.area));
}

/**
 * Estimates residential property purchase price using median price-per-sq-ft
 * from comparable listings, falling back from area+BHK to area or citywide BHK.
 */
export function estimatePropertyValue(
  properties: Array<{ location: string; bhk: number; area: number; price: number }>,
  { location, bhk, sqft }: { location: string; bhk: number; sqft: number },
): PropertyEstimate | null {
  if (!Number.isFinite(sqft) || sqft <= 0) return null;
  const query = location.trim().toLowerCase();
  const valid = properties.filter((p) => p.area > 0 && p.price > 0);
  if (valid.length === 0) return null;

  const areaBhk = query ? valid.filter((p) => p.location.trim().toLowerCase() === query && p.bhk === bhk) : [];
  const areaOnly = query ? valid.filter((p) => p.location.trim().toLowerCase() === query) : [];
  const cityBhk = valid.filter((p) => p.bhk === bhk);

  let pool: typeof valid;
  let scope: PropertyEstimate["scope"];
  if (areaBhk.length >= 3) {
    pool = areaBhk;
    scope = "area_bhk";
  } else if (areaOnly.length >= 3) {
    pool = areaOnly;
    scope = "area";
  } else if (cityBhk.length >= 3) {
    pool = cityBhk;
    scope = "city_bhk";
  } else {
    return null;
  }

  const rates = pool.map((p) => p.price / p.area).sort((a, b) => a - b);
  const pricePerSqftMedian = Math.round(percentile(rates, 0.5));
  const pricePerSqftP25 = Math.round(percentile(rates, 0.25));
  const pricePerSqftP75 = Math.round(percentile(rates, 0.75));

  return {
    estimatedPrice: Math.round(pricePerSqftMedian * sqft),
    pricePerSqftMedian,
    pricePerSqftP25,
    pricePerSqftP75,
    estimatedLow: Math.round(pricePerSqftP25 * sqft),
    estimatedHigh: Math.round(pricePerSqftP75 * sqft),
    sampleSize: pool.length,
    scope,
  };
}
