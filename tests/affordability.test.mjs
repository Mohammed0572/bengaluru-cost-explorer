import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

function transpile(relativePath) {
  const source = readFileSync(new URL(relativePath, import.meta.url), "utf8");
  return ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
}

const pricesExports = {};
vm.runInNewContext(transpile("../src/lib/prices.ts"), { exports: pricesExports, require: () => ({}) });

const exports = {};
vm.runInNewContext(transpile("../src/lib/affordability.ts"), {
  exports,
  require: (spec) => (spec === "./prices" ? pricesExports : {}),
});

const { latestCostSnapshots, rankNeighborhoodsByBudget, estimatePropertyValue } = exports;

test("latestCostSnapshots keeps newest dated snapshot and retains all undated rows", () => {
  const items = [
    { id: "1", area: "Hebbal", category: "Housing", item: "2BHK Rent", avg_price: 19000, unit: "month", source: "RentWise", observed_at: "2026-11-01", created_at: "2026-11-01T00:00:00Z" },
    { id: "2", area: "Hebbal", category: "Housing", item: "2BHK Rent", avg_price: 20000, unit: "month", source: "RentWise", observed_at: "2026-12-19", created_at: "2026-12-19T00:00:00Z" },
    { id: "3", area: "Hebbal", category: "Food", item: "Filter Coffee", avg_price: 30, unit: "cup", source: "crowdsourced", observed_at: null, created_at: "2026-12-01T00:00:00Z" },
    { id: "4", area: "Hebbal", category: "Food", item: "Filter Coffee", avg_price: 35, unit: "cup", source: "crowdsourced", observed_at: null, created_at: "2026-12-02T00:00:00Z" },
  ];
  const latest = latestCostSnapshots(items);
  assert.equal(latest.length, 3);
  assert.equal(latest.find((i) => i.category === "Housing").avg_price, 20000);
});

test("rankNeighborhoodsByBudget classifies fits/stretch/over and filters thin samples", () => {
  const items = [
    { id: "1", area: "Electronic City", category: "Housing", item: "2BHK Rent", avg_price: 23000, median_price: 23000, min_price: 17225, max_price: 30000, sample_size: 60, unit: "month", observed_at: "2026-12-19", created_at: "2026-12-19T00:00:00Z" },
    { id: "2", area: "Banashankari", category: "Housing", item: "2BHK Rent", avg_price: 36500, median_price: 36500, min_price: 32750, max_price: 43250, sample_size: 6, unit: "month", observed_at: "2026-12-19", created_at: "2026-12-19T00:00:00Z" },
    { id: "3", area: "Bellandur", category: "Housing", item: "2BHK Rent", avg_price: 62000, median_price: 62000, min_price: 60000, max_price: 65000, sample_size: 13, unit: "month", observed_at: "2026-12-19", created_at: "2026-12-19T00:00:00Z" },
    { id: "4", area: "Cholanayakanahalli", category: "Housing", item: "2BHK Rent", avg_price: 25000, median_price: 25000, min_price: 24000, max_price: 30000, sample_size: 3, unit: "month", observed_at: "2026-12-19", created_at: "2026-12-19T00:00:00Z" },
    { id: "5", area: "All Areas", category: "Utilities", item: "Electricity", avg_price: 2000, unit: "month", observed_at: null, created_at: "2026-12-01T00:00:00Z" },
  ];

  const all = rankNeighborhoodsByBudget(items, { maxMonthlyBudget: 35000, housing: "2BHK Rent", includeEssentials: false });
  assert.deepEqual(Array.from(all, (r) => r.area), ["Electronic City", "Cholanayakanahalli", "Banashankari", "Bellandur"]);
  assert.deepEqual(Array.from(all, (r) => r.status), ["fits", "fits", "stretch", "over"]);
  assert.equal(all[1].thinSample, true);

  const filtered = rankNeighborhoodsByBudget(items, { maxMonthlyBudget: 35000, housing: "2BHK Rent", minSampleSize: 5, includeEssentials: false });
  assert.equal(filtered.some((r) => r.area === "Cholanayakanahalli"), false);

  const withEssentials = rankNeighborhoodsByBudget(items, { maxMonthlyBudget: 35000, housing: "2BHK Rent", minSampleSize: 5, includeEssentials: true });
  assert.equal(withEssentials[0].estimatedTotal, 25000);
});

test("estimatePropertyValue prefers area+BHK and falls back cleanly", () => {
  const properties = [
    { location: "Whitefield", bhk: 2, area: 1000, price: 8000000 },
    { location: "Whitefield", bhk: 2, area: 1000, price: 10000000 },
    { location: "Whitefield", bhk: 2, area: 1000, price: 12000000 },
    { location: "Hebbal", bhk: 3, area: 1500, price: 15000000 },
    { location: "Hebbal", bhk: 3, area: 1500, price: 18000000 },
    { location: "Hebbal", bhk: 3, area: 1500, price: 21000000 },
  ];

  const est = estimatePropertyValue(properties, { location: "Whitefield", bhk: 2, sqft: 1200 });
  assert.equal(est.scope, "area_bhk");
  assert.equal(est.pricePerSqftMedian, 10000);
  assert.equal(est.estimatedPrice, 12000000);
  assert.equal(est.sampleSize, 3);

  const fallbackArea = estimatePropertyValue(properties, { location: "Whitefield", bhk: 3, sqft: 1000 });
  assert.equal(fallbackArea.scope, "area");

  assert.equal(estimatePropertyValue(properties, { location: "Whitefield", bhk: 2, sqft: 0 }), null);
});
