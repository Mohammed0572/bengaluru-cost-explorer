import assert from "node:assert/strict";
import test from "node:test";
import { BENGALURU_CENTER, NEIGHBORHOOD_COORDINATES, coordinatesForArea, normalizeArea } from "../src/lib/areas.ts";
import { buildCostItemsSql, normalizeCostItemRow, parseCsv } from "../scripts/import-cost-items.mjs";

test("normalizeArea unifies spelling variants and citywide labels", () => {
  assert.equal(normalizeArea("BTM"), "BTM Layout");
  assert.equal(normalizeArea("  btm   layout "), "BTM Layout");
  assert.equal(normalizeArea("Vijay Nagar"), "Vijayanagar");
  assert.equal(normalizeArea("Yeshwantpur"), "Yeshwanthpur");
  assert.equal(normalizeArea("Brookfield"), "Brookefield");
  assert.equal(normalizeArea("Bengaluru"), "All Areas");
  assert.equal(normalizeArea("  "), "All Areas");
  assert.equal(normalizeArea("Unknown Area"), "Unknown Area");
});

test("coordinatesForArea resolves all 20 expansion localities and avoids fallback collisions", () => {
  const expansionAreas = [
    "Hebbal", "Yelahanka", "Thanisandra", "Hennur", "Jakkur",
    "BTM", "JP Nagar", "Banashankari", "Bannerghatta Road", "Basavanagudi",
    "Bellandur", "Sarjapur Road", "KR Puram", "Mahadevapura", "Brookefield",
    "Rajajinagar", "Vijay Nagar", "Nagarbhavi", "Kengeri", "Yeshwantpur",
  ];
  for (const area of expansionAreas) {
    const coords = coordinatesForArea(area);
    assert.notDeepEqual(coords, BENGALURU_CENTER, `${area} should not fall back to city center`);
  }
  assert.deepEqual(coordinatesForArea("Brookfield"), NEIGHBORHOOD_COORDINATES.Brookefield);
  assert.deepEqual(coordinatesForArea("BTM 2nd Stage"), NEIGHBORHOOD_COORDINATES["BTM Layout"]);
  assert.deepEqual(coordinatesForArea("Nowhere Special"), BENGALURU_CENTER);
});

test("parseCsv handles BOM, CRLF, quoted commas, escaped quotes, and header aliases", () => {
  const csv = [
    "\uFEFFLocality,BHK,Median Rent,Listings,Month,Note",
    '"BTM",2,"₹32,500",45,2026-12,"Near ""Silk Board"""',
    "",
  ].join("\r\n");
  const rows = parseCsv(csv);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].area, "BTM");
  assert.equal(rows[0].bhk, "2");
  assert.equal(rows[0].median_price, "₹32,500");
  assert.equal(rows[0].sample_size, "45");
  assert.equal(rows[0].observed_at, "2026-12");
  assert.equal(rows[0].note, 'Near "Silk Board"');
});

test("normalizeCostItemRow maps RentWise-style rental rows and canonicalizes housing items", () => {
  const row = normalizeCostItemRow(
    {
      __row: 2,
      area: "Vijay Nagar",
      bhk: "2 BHK",
      median_price: "₹28,500",
      sample_size: "19",
      observed_at: "2026-12",
    },
    { source: "RentWise (CC BY 4.0)", priceType: "asking" },
  );
  assert.deepEqual(row, {
    area: "Vijayanagar",
    category: "Housing",
    item: "2BHK Rent",
    min_price: null,
    max_price: null,
    avg_price: null,
    median_price: 28500,
    p25_price: null,
    p75_price: null,
    unit: "month",
    source: "RentWise (CC BY 4.0)",
    observed_at: "2026-12-01",
    sample_size: 19,
    price_type: "asking",
  });

  const apt = normalizeCostItemRow({
    __row: 3,
    area: "Yeshwantpur",
    category: "Housing",
    item: "1 BHK Apartment",
    avg_price: "18000",
    unit: "₹/Month",
    source: "Survey",
    observed_at: "2026-11-15",
  });
  assert.equal(apt.area, "Yeshwanthpur");
  assert.equal(apt.item, "1BHK Rent");
  assert.equal(apt.unit, "month");

  const rk = normalizeCostItemRow(
    {
      __row: 4,
      area: "Ulsoor",
      bhk: "1RK",
      median_price: "12000",
      p25_price: "10500",
      p75_price: "14000",
      sample_size: "5",
      observed_at: "2026-12-19",
    },
    { source: "RentWise Bangalore Rent Index (rentwise.devshipit.com), CC BY 4.0", priceType: "asking" },
  );
  assert.equal(rk.area, "Halasuru");
  assert.equal(rk.item, "1RK Rent");
  assert.equal(rk.p25_price, 10500);
  assert.equal(rk.p75_price, 14000);
  assert.equal(rk.min_price, null);
  assert.equal(rk.max_price, null);
  assert.equal(rk.median_price, 12000);
  assert.equal(rk.avg_price, null);
});

test("normalizeCostItemRow rejects invalid dates, sample sizes, and inverted ranges", () => {
  assert.throws(
    () =>
      normalizeCostItemRow({
        __row: 2,
        area: "Hebbal",
        category: "Housing",
        item: "1BHK Rent",
        avg_price: "20000",
        unit: "month",
        source: "Test",
        observed_at: "2026-02-30",
      }),
    /invalid calendar date/,
  );
  assert.throws(
    () =>
      normalizeCostItemRow({
        __row: 2,
        area: "Hebbal",
        category: "Housing",
        item: "1BHK Rent",
        avg_price: "20000",
        unit: "month",
        source: "Test",
        observed_at: "2026-13",
      }),
    /invalid calendar month/,
  );
  assert.throws(
    () =>
      normalizeCostItemRow({
        __row: 2,
        area: "   ",
        category: "Housing",
        item: "1BHK Rent",
        avg_price: "20000",
        unit: "month",
        source: "Test",
        observed_at: "2026-12",
      }),
    /missing required area/,
  );
  assert.throws(
    () =>
      normalizeCostItemRow({
        __row: 3,
        area: "Hebbal",
        category: "Housing",
        item: "1BHK Rent",
        avg_price: "20000",
        p25_price: "30000",
        p75_price: "20000",
        unit: "month",
        source: "Test",
        observed_at: "2026-12-01",
      }),
    /p25_price/,
  );
  assert.throws(
    () =>
      normalizeCostItemRow({
        __row: 3,
        area: "Hebbal",
        category: "Housing",
        item: "1BHK Rent",
        avg_price: "20000",
        unit: "month",
        source: "Test",
        observed_at: "2026-12-01",
        sample_size: "0",
      }),
    /positive integer/,
  );
  assert.throws(
    () =>
      normalizeCostItemRow({
        __row: 4,
        area: "Hebbal",
        category: "Housing",
        item: "1BHK Rent",
        avg_price: "20000",
        min_price: "30000",
        max_price: "10000",
        unit: "month",
        source: "Test",
        observed_at: "2026-12-01",
      }),
    /min_price/,
  );
});

test("buildCostItemsSql deduplicates rows, escapes quotes, and emits idempotent ON CONFLICT", () => {
  const base = {
    area: "BTM Layout",
    category: "Food",
    item: "Chef's Thali",
    min_price: 120,
    max_price: 180,
    avg_price: 150,
    median_price: 145,
    unit: "meal",
    source: "Local Survey",
    observed_at: "2026-12-01",
    sample_size: 10,
    price_type: "survey",
  };
  const { sql, rowCount, duplicateCount } = buildCostItemsSql([
    base,
    { ...base, avg_price: 160 },
  ]);
  assert.equal(rowCount, 1);
  assert.equal(duplicateCount, 1);
  assert.match(sql, /'Chef''s Thali'/);
  assert.match(sql, /160/);
  assert.match(sql, /WHERE observed_at IS NOT NULL/);
  assert.match(sql, /DO UPDATE SET/);

  const skipSql = buildCostItemsSql([base], { onConflict: "nothing" }).sql;
  assert.match(skipSql, /DO NOTHING/);
});

test("parseCsv + normalizeCostItemRow handle RentWise rent-history.csv snapshots", () => {
  const historyCsv = [
    "snapshot_date,area,area_id,bhk,median_rent_inr,p25,p75,listings",
    "2026-10-27,AECS Layout,512,2BHK,38000,32000,45000,7",
    "2026-10-27,AECS Layout,512,1RK,14000,12000,16000,4",
  ].join("\n");
  const rows = parseCsv(historyCsv).map((r) =>
    normalizeCostItemRow(r, {
      source: "RentWise Bangalore Rent Index (rentwise.devshipit.com), CC BY 4.0",
      priceType: "asking",
    }),
  );
  assert.equal(rows.length, 2);
  assert.equal(rows[0].observed_at, "2026-10-27");
  assert.equal(rows[0].area, "AECS Layout");
  assert.equal(rows[0].item, "2BHK Rent");
  assert.equal(rows[0].p25_price, 32000);
  assert.equal(rows[0].p75_price, 45000);
  assert.equal(rows[0].min_price, null);
  assert.equal(rows[0].max_price, null);
  assert.equal(rows[0].avg_price, null);
  assert.equal(rows[0].median_price, 38000);
  assert.equal(rows[0].sample_size, 7);
  assert.equal(rows[1].item, "1RK Rent");
  assert.deepEqual(coordinatesForArea("AECS Layout"), NEIGHBORHOOD_COORDINATES["AECS Layout"]);
});
