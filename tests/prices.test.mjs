import assert from "node:assert/strict";
import test from "node:test";
import {
  budgetPrice,
  categoryPrices,
  categoryPricesSeparated,
  filterPrices,
  formatInr,
  housingAverages,
  latestCostSnapshots,
  neighborhoods,
  priceUnit,
  representativePrice,
} from "../src/lib/prices.ts";

const prices = [
  { area: "Koramangala", category: "Housing", item: "1BHK Rent", avg_price: 26000, unit: "month" },
  { area: "Koramangala", category: "Housing", item: "1 BHK Rent", avg_price: 28000, unit: "₹/month" },
  { area: "Koramangala", category: "Housing", item: "2BHK Rent", avg_price: 45000, unit: "month" },
  { area: "Koramangala", category: "Housing", item: "1BHK Rent", avg_price: 1500, unit: "day" },
  { area: "Electronic City", category: "Housing", item: "1BHK Rent", avg_price: 16000, unit: "month" },
  { area: "All Areas", category: "Food", item: "Coffee", avg_price: 30, unit: "cup" },
  { area: "All Areas", category: "Food", item: "Masala Dosa", avg_price: 60, unit: "plate" },
  { area: "All Areas", category: "Utilities", item: "Water", avg_price: 500, unit: "per month" },
];

test("neighborhoods come from the records and omit the citywide filter", () => {
  assert.deepEqual(neighborhoods(prices), ["Electronic City", "Koramangala"]);
});

test("search and area intersect, and housing summaries never mix BHK tiers", () => {
  const matches = filterPrices(prices, "Koramangala", " 1 BHK ");
  assert.equal(matches.length, 3);
  assert.deepEqual(housingAverages(matches), { rent: 27000, rent2bhk: null, byConfig: { "1bhk": 27000 } });
  assert.deepEqual(housingAverages(filterPrices(prices, "Koramangala", "")), {
    rent: 27000,
    rent2bhk: 45000,
    byConfig: { "1bhk": 27000, "2bhk": 45000 },
  });
  assert.equal(housingAverages(prices).rent, 70000 / 3);

  // Yelahanka regression test: 2BHK (36k), 3BHK (60k), 4BHK (550k) must stay separate (never 215,333).
  const yelahanka = [
    { area: "Yelahanka", category: "Housing", item: "2BHK Rent", avg_price: null, median_price: 36000, unit: "month", observed_at: "2026-12-19", source: "RentWise" },
    { area: "Yelahanka", category: "Housing", item: "3BHK Rent", avg_price: null, median_price: 60000, unit: "month", observed_at: "2026-12-19", source: "RentWise" },
    { area: "Yelahanka", category: "Housing", item: "4BHK Rent", avg_price: null, median_price: 550000, unit: "month", observed_at: "2026-12-19", source: "RentWise" },
  ];
  const summary = housingAverages(yelahanka);
  assert.equal(summary.rent, null);
  assert.equal(summary.rent2bhk, 36000);
  assert.deepEqual(summary.byConfig, { "2bhk": 36000, "3bhk": 60000, "4bhk": 550000 });
  const separated = categoryPricesSeparated(yelahanka, "month");
  assert.equal(separated.average, null);
  assert.equal(separated.rows.length, 3);
});

test("historical snapshots never distort current averages", () => {
  const withHistory = [
    { area: "Hebbal", category: "Housing", item: "2BHK Rent", avg_price: null, median_price: 15000, unit: "month", observed_at: "2026-10-27", source: "RentWise" },
    { area: "Hebbal", category: "Housing", item: "2BHK Rent", avg_price: null, median_price: 16000, unit: "month", observed_at: "2026-11-15", source: "RentWise" },
    { area: "Hebbal", category: "Housing", item: "2BHK Rent", avg_price: null, median_price: 20000, unit: "month", observed_at: "2026-12-19", source: "RentWise" },
  ];
  assert.equal(latestCostSnapshots(withHistory).length, 1);
  assert.equal(housingAverages(withHistory).rent2bhk, 20000);
  assert.equal(budgetPrice(withHistory, "Hebbal", "Housing", "2BHK Rent", "month"), 20000);
  assert.equal(categoryPrices(withHistory, "month").average, 20000);
});

test("category averages compare one unit and weight each record once", () => {
  const food = filterPrices(prices, "All Areas", "food");
  assert.equal(food.length, 2);
  assert.equal(categoryPrices(food, "plate").average, 60);
  assert.equal(categoryPrices(food, "cup").average, 30);
  const monthly = categoryPrices(prices, "month");
  assert.equal(monthly.count, 5);
  assert.equal(monthly.average, 115500 / 5);
  assert.deepEqual(monthly.rows.map(row => row.price), [28750, 500]);
});

test("empty filters and absent units have no price, while zero is valid", () => {
  const empty = filterPrices(prices, "Electronic City", "coffee");
  assert.deepEqual(housingAverages(empty), { rent: null, rent2bhk: null, byConfig: {} });
  assert.equal(categoryPrices(prices, "ride").average, null);
  assert.equal(housingAverages([{ ...prices[0], avg_price: 0 }]).rent, 0);
  assert.equal(representativePrice({ avg_price: null, median_price: 24000 }), 24000);
  assert.equal(representativePrice({ avg_price: null, median_price: null }), null);
});

test("units and rupees use consistent display formats", () => {
  assert.equal(priceUnit(" ₹/Month "), "month");
  assert.equal(priceUnit("monthly"), "month");
  assert.equal(priceUnit("person"), "person");
  assert.equal(priceUnit(null), "unit");
  assert.equal(formatInr(12345678), "₹1,23,45,678");
});

test("the budget prefers local prices and only uses compatible units for fallbacks", () => {
  assert.equal(budgetPrice(prices, "Koramangala", "Housing", "1BHK Rent", "month"), 27000);
  assert.equal(budgetPrice(prices, "Whitefield", "Housing", "1BHK Rent", "month"), 70000 / 3);
  assert.equal(budgetPrice(prices, "Whitefield", "Food", "Coffee", "meal"), null);
  assert.equal(budgetPrice(prices, "Whitefield", "Food", "Coffee", "cup"), 30);
});
