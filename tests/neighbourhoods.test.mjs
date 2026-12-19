import assert from "node:assert/strict";
import test from "node:test";
import { buildGuides, filterGuides, medianRent, quickBudget } from "../src/lib/neighbourhoods.ts";

const one = [
  { area: "Indiranagar", rentMedian: 20000 },
  { area: "Halasuru", rentMedian: 12000 },
  { area: "Marathahalli", rentMedian: 15000 },
];
const two = [{ area: "Jayanagar", rentMedian: 12000 }];
const guides = buildGuides([
  { area: "Jayanagar", item: "2BHK Rent", category: "Housing", unit: "month" },
  { area: "All Areas", item: "Coffee", category: "Food", unit: "cup" },
  { area: "New area", item: "Lunch", category: "Food", unit: "meal for two", median_price: 280 },
], one, two);

test("filters use local 1BHK values and include the threshold, never a 2BHK or missing price", () => {
  assert.deepEqual(filterGuides(guides, "rent", "").map(g => g.name), ["Halasuru", "Marathahalli"]);
  assert.equal(filterGuides(guides, "Green", "  JAYA ")[0].two.rentMedian, 12000);
  assert.equal(filterGuides(guides, "Purple", "jaya").length, 0);
  assert.equal(filterGuides(guides, "all", "All Areas").length, 0);
});

test("meal filter uses the selected examples and falls back to a local meal for two", () => {
  assert.equal(filterGuides(guides, "meal", "indira")[0].meal, 300);
  assert.equal(filterGuides(guides, "meal", "new")[0].meal, 280);
  assert.equal(filterGuides(guides, "meal", "jaya").length, 0);
});

test("neighbourhood median uses priced areas only and needs a comparison", () => {
  assert.equal(medianRent(one), 15000);
  assert.equal(medianRent(one.slice(0, 2)), 16000);
  assert.equal(medianRent(two), null);
});

test("quick check counts rent once and rejects missing prices or invalid inputs", () => {
  assert.deepEqual(quickBudget("35000", "10500", 12000), { total: 22500, remaining: 12500 });
  assert.deepEqual(quickBudget("15000", "0", 20000), { total: 20000, remaining: -5000 });
  for (const args of [["20000", "5000"], ["", "0", 15000], ["20000", "", 15000], ["100", "-1", 100]]) {
    assert.equal(quickBudget(...args), null);
  }
});
