#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { normalizeArea } from "../src/lib/areas.ts";
import { priceUnit } from "../src/lib/prices.ts";

const HEADER_ALIASES = {
  area: "area",
  locality: "area",
  neighborhood: "area",
  neighbourhood: "area",
  location: "area",
  category: "category",
  item: "item",
  item_name: "item",
  name: "item",
  bhk: "bhk",
  bedrooms: "bhk",
  configuration: "bhk",
  avg_price: "avg_price",
  avg_rent: "avg_price",
  mean_price: "avg_price",
  mean_rent: "avg_price",
  price: "avg_price",
  rent: "avg_price",
  min_price: "min_price",
  min_rent: "min_price",
  max_price: "max_price",
  max_rent: "max_price",
  p25: "p25_price",
  p25_price: "p25_price",
  p75: "p75_price",
  p75_price: "p75_price",
  median_price: "median_price",
  median_rent: "median_price",
  median_rent_inr: "median_price",
  median: "median_price",
  unit: "unit",
  source: "source",
  observed_at: "observed_at",
  as_of: "observed_at",
  date: "observed_at",
  month: "observed_at",
  period: "observed_at",
  snapshot_date: "observed_at",
  sample_size: "sample_size",
  sample: "sample_size",
  samples: "sample_size",
  count: "sample_size",
  listings: "sample_size",
  listing_count: "sample_size",
  n: "sample_size",
  price_type: "price_type",
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

/**
 * Parses RFC-4180 CSV text into an array of string records keyed by normalized header name.
 */
export function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\r") {
      if (clean[i + 1] === "\n") i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmptyRows = rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
  if (nonEmptyRows.length === 0) return [];

  const headers = nonEmptyRows[0].map((header) => {
    const key = header.trim().toLowerCase().replace(/[\s-]+/g, "_");
    return HEADER_ALIASES[key] ?? key;
  });

  return nonEmptyRows.slice(1).map((cells, index) => {
    const record = { __row: index + 2 };
    headers.forEach((header, colIndex) => {
      record[header] = (cells[colIndex] ?? "").trim();
    });
    return record;
  });
}

function parseNumber(raw, label, rowNum) {
  if (raw === undefined || raw === null || raw === "") return null;
  const cleaned = String(raw).replace(/[₹,\s]/g, "");
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) {
    throw new Error(`Row ${rowNum}: invalid ${label} "${raw}"`);
  }
  return Math.round(num * 100) / 100;
}

function parseSampleSize(raw, rowNum) {
  if (raw === undefined || raw === null || raw === "") return null;
  const cleaned = String(raw).replace(/[,\s]/g, "");
  const num = Number(cleaned);
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error(`Row ${rowNum}: sample_size must be a positive integer, got "${raw}"`);
  }
  return num;
}

function parseObservedAt(raw, rowNum) {
  if (raw === undefined || raw === null || raw === "") return null;
  const trimmed = String(raw).trim();
  if (MONTH_RE.test(trimmed)) {
    const [, monthStr] = trimmed.split("-");
    const month = Number(monthStr);
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new Error(`Row ${rowNum}: invalid calendar month "${raw}"`);
    }
    return `${trimmed}-01`;
  }
  if (DATE_RE.test(trimmed)) {
    const parsed = new Date(`${trimmed}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== trimmed) {
      throw new Error(`Row ${rowNum}: invalid calendar date "${raw}"`);
    }
    return trimmed;
  }
  throw new Error(`Row ${rowNum}: observed_at must be YYYY-MM-DD or YYYY-MM, got "${raw}"`);
}

function normalizeHousingItem(rawItem, rawBhk) {
  const bhkText = (rawBhk ?? "").trim().toLowerCase();
  const itemText = (rawItem ?? "").trim();
  const candidate = itemText || bhkText;

  if (!candidate) return "";
  if (/^pg(?:\s+accommodation|\s+room)?$/i.test(candidate)) return "PG Accommodation";

  const bhkMatch = candidate.match(/^(\d+)\s*(bhk|rk)(?:\s+(?:apartment|flat|rent))?$/i);
  if (bhkMatch) return `${bhkMatch[1]}${bhkMatch[2].toUpperCase()} Rent`;
  if (/^\d+$/.test(candidate)) return `${candidate}BHK Rent`;

  return itemText;
}

/**
 * Validates and normalizes a parsed CSV record into a canonical cost_items row.
 */
export function normalizeCostItemRow(record, defaults = {}) {
  const rowNum = record.__row ?? "?";
  const rawArea = (record.area || defaults.area || "").trim();
  if (!rawArea) {
    throw new Error(`Row ${rowNum}: missing required area (pass --area or include an area column)`);
  }
  const area = normalizeArea(rawArea);

  const hasBhk = Boolean(record.bhk);
  const category = (record.category || (hasBhk ? "Housing" : "") || defaults.category || "").trim();
  if (!category) {
    throw new Error(`Row ${rowNum}: missing required category`);
  }

  const isHousing = category.toLowerCase() === "housing";
  const item = isHousing
    ? normalizeHousingItem(record.item, record.bhk)
    : (record.item || "").trim();
  if (!item) {
    throw new Error(`Row ${rowNum}: missing required item (or bhk for Housing rows)`);
  }

  const rawUnit = record.unit || (isHousing ? "month" : "") || defaults.unit || "";
  if (!rawUnit.trim()) {
    throw new Error(`Row ${rowNum}: missing required unit`);
  }
  const unit = priceUnit(rawUnit);

  const source = (record.source || defaults.source || "").trim();
  if (!source) {
    throw new Error(`Row ${rowNum}: missing required source (pass --source or include a source column)`);
  }

  const observedAtRaw = record.observed_at || defaults.observedAt || "";
  const observed_at = parseObservedAt(observedAtRaw, rowNum);
  if (!observed_at) {
    throw new Error(`Row ${rowNum}: missing required observed_at (pass --observed-at YYYY-MM-DD or include a column)`);
  }

  const median_price = parseNumber(record.median_price, "median_price", rowNum);
  const avg_price = parseNumber(record.avg_price, "avg_price", rowNum);
  if (avg_price === null && median_price === null) {
    throw new Error(`Row ${rowNum}: missing avg_price or median_price`);
  }

  const min_price = parseNumber(record.min_price, "min_price", rowNum);
  const max_price = parseNumber(record.max_price, "max_price", rowNum);
  if (min_price !== null && max_price !== null && min_price > max_price) {
    throw new Error(`Row ${rowNum}: min_price (${min_price}) cannot exceed max_price (${max_price})`);
  }

  const p25_price = parseNumber(record.p25_price, "p25_price", rowNum);
  const p75_price = parseNumber(record.p75_price, "p75_price", rowNum);
  if (p25_price !== null && p75_price !== null && p25_price > p75_price) {
    throw new Error(`Row ${rowNum}: p25_price (${p25_price}) cannot exceed p75_price (${p75_price})`);
  }

  const sample_size = parseSampleSize(record.sample_size, rowNum);
  const price_type = (record.price_type || defaults.priceType || "").trim() || null;

  return {
    area,
    category,
    item,
    min_price,
    max_price,
    avg_price,
    median_price,
    p25_price,
    p75_price,
    unit,
    source,
    observed_at,
    sample_size,
    price_type,
  };
}

function sqlString(value) {
  if (value === null || value === undefined) return "NULL";
  return `'${String(value).replace(/'/g, "''")}'`;
}

function sqlNumber(value) {
  if (value === null || value === undefined) return "NULL";
  return Number.isFinite(value) ? String(value) : "NULL";
}

function dedupeRows(rows) {
  const map = new Map();
  for (const row of rows) {
    const key = [
      row.area.trim().toLowerCase(),
      row.category.trim().toLowerCase(),
      row.item.trim().toLowerCase(),
      row.unit.trim().toLowerCase(),
      row.source.trim().toLowerCase(),
      row.observed_at,
    ].join("\u0000");
    map.set(key, row);
  }
  return {
    uniqueRows: [...map.values()],
    duplicateCount: rows.length - map.size,
  };
}

/**
 * Builds an idempotent SQL script inserting/updating normalized cost_items snapshots.
 */
export function buildCostItemsSql(rows, { onConflict = "update" } = {}) {
  const { uniqueRows, duplicateCount } = dedupeRows(rows);
  if (uniqueRows.length === 0) {
    return { sql: "", rowCount: 0, duplicateCount: 0 };
  }

  const valuesSql = uniqueRows
    .map(
      (r) =>
        `  (${sqlString(r.category)}, ${sqlString(r.item)}, ${sqlNumber(r.min_price)}, ${sqlNumber(r.max_price)}, ${sqlNumber(r.avg_price)}, ${sqlNumber(r.median_price)}, ${sqlNumber(r.p25_price)}, ${sqlNumber(r.p75_price)}, ${sqlNumber(r.sample_size)}, ${sqlString(r.observed_at)}, ${sqlString(r.price_type)}, ${sqlString(r.unit)}, ${sqlString(r.area)}, ${sqlString(r.source)})`,
    )
    .join(",\n");

  const conflictClause =
    onConflict === "nothing"
      ? "DO NOTHING"
      : `DO UPDATE SET
  min_price = EXCLUDED.min_price,
  max_price = EXCLUDED.max_price,
  avg_price = EXCLUDED.avg_price,
  median_price = EXCLUDED.median_price,
  p25_price = EXCLUDED.p25_price,
  p75_price = EXCLUDED.p75_price,
  sample_size = EXCLUDED.sample_size,
  price_type = EXCLUDED.price_type`;

  const sql = `-- Generated by scripts/import-cost-items.mjs
-- Requires migrations:
--   supabase/migrations/20261219184500_add_cost_item_provenance.sql
--   supabase/migrations/20261219184600_fix_cost_items_schema_and_rls.sql
BEGIN;

INSERT INTO public.cost_items (
  category,
  item,
  min_price,
  max_price,
  avg_price,
  median_price,
  p25_price,
  p75_price,
  sample_size,
  observed_at,
  price_type,
  unit,
  area,
  source
) VALUES
${valuesSql}
ON CONFLICT (
  lower(btrim(area)),
  lower(btrim(category)),
  lower(btrim(item)),
  lower(btrim(unit)),
  lower(btrim(source)),
  observed_at
) WHERE observed_at IS NOT NULL
${conflictClause};

COMMIT;
`;

  return { sql, rowCount: uniqueRows.length, duplicateCount };
}

function parseCliArgs(argv) {
  const args = { dryRun: false, onConflict: "update" };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--dry-run") {
      args.dryRun = true;
    } else if (token === "--out") {
      args.out = argv[++i];
    } else if (token === "--source") {
      args.source = argv[++i];
    } else if (token === "--observed-at") {
      args.observedAt = argv[++i];
    } else if (token === "--price-type") {
      args.priceType = argv[++i];
    } else if (token === "--category") {
      args.category = argv[++i];
    } else if (token === "--area") {
      args.area = argv[++i];
    } else if (token === "--unit") {
      args.unit = argv[++i];
    } else if (token === "--on-conflict") {
      args.onConflict = argv[++i];
    } else if (token === "--help" || token === "-h") {
      args.help = true;
    } else {
      positional.push(token);
    }
  }
  args.input = positional[0];
  return args;
}

function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help || !args.input) {
    console.log(
      "Usage: node scripts/import-cost-items.mjs <input.csv> [--out output.sql] [--source NAME] [--observed-at YYYY-MM-DD] [--price-type TYPE] [--on-conflict update|nothing] [--dry-run]",
    );
    process.exit(args.help ? 0 : 1);
  }

  if (args.onConflict !== "update" && args.onConflict !== "nothing") {
    throw new Error(`Invalid --on-conflict value "${args.onConflict}" (expected "update" or "nothing")`);
  }

  const inputPath = resolve(args.input);
  const csvText = readFileSync(inputPath, "utf8");
  const records = parseCsv(csvText);
  if (records.length === 0) {
    throw new Error(`No data rows found in ${inputPath}`);
  }

  const normalized = records.map((record) =>
    normalizeCostItemRow(record, {
      area: args.area,
      source: args.source,
      observedAt: args.observedAt,
      priceType: args.priceType,
      category: args.category,
      unit: args.unit,
    }),
  );

  const { sql, rowCount, duplicateCount } = buildCostItemsSql(normalized, {
    onConflict: args.onConflict,
  });

  const areas = [...new Set(normalized.map((r) => r.area))].sort((a, b) => a.localeCompare(b));
  console.log(`Parsed ${records.length} rows -> ${rowCount} unique snapshot rows (${duplicateCount} duplicates merged).`);
  console.log(`Areas (${areas.length}): ${areas.join(", ")}`);

  if (args.dryRun) {
    return;
  }

  if (args.out) {
    const outPath = resolve(args.out);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, sql, "utf8");
    console.log(`Wrote SQL to ${outPath}`);
  } else {
    process.stdout.write(sql);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
