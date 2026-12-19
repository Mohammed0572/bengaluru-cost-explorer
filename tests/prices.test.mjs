import assert from "node:assert/strict";
import test from "node:test";
import { budgetPrice, categoryPrices, filterPrices, formatInr, housingAverages, neighborhoods, priceUnit } from "../src/lib/prices.ts";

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

test("search and area intersect, and only monthly rents contribute to 1BHK rent", () => {
  const matches = filterPrices(prices, "Koramangala", " 1 BHK ");
  assert.equal(matches.length, 3);
  assert.deepEqual(housingAverages(matches), { housing: 27000, rent: 27000 });
  assert.deepEqual(housingAverages(filterPrices(prices, "Koramangala", "")), { housing: 33000, rent: 27000 });
  assert.equal(housingAverages(prices).rent, 70000 / 3);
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
  assert.deepEqual(housingAverages(empty), { housing: null, rent: null });
  assert.equal(categoryPrices(prices, "ride").average, null);
  assert.equal(housingAverages([{ ...prices[0], avg_price: 0 }]).rent, 0);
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
