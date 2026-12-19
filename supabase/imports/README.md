# Bengaluru listing imports

The imports are preserved in the idempotent SQL migration `../migrations/20261204160000_import_kaggle_listings.sql`.

| Dataset | License | Imported rows |
| --- | --- | ---: |
| [Zomato Bangalore Dataset](https://www.kaggle.com/datasets/absin7/zomato-bangalore-dataset) by absin7 | CC0 | 12,112 restaurants |
| [99acres Bengaluru Dataset](https://www.kaggle.com/datasets/rohan2662/99acres-bengaluru-dataset) by rohan2662 | GPL-2.0 | 392 properties |
| [House Prices Bangalore 2025](https://www.kaggle.com/datasets/sydsxdiq/house-prices-bangalore2025) by sydsxdiq | CC BY-SA 4.0 | 1,000 properties |

The Zomato source had 51,717 rows. Restaurants were deduplicated by normalized name and neighborhood, retaining the row with the most votes. Ratings, cuisines, cost for two, and restaurant type were kept; blank names and neighborhoods were removed. Existing database records were excluded, and a unique index makes future reruns safe.

Property rows with missing or invalid prices, areas, locations, or BHK counts were removed. The 99acres cleaned workbook's prices were converted from lakhs to rupees. That workbook does not include bathroom counts, so those rows store `bath = 0`; the UI displays this as unknown. Existing database rows and duplicate source rows were excluded.

These are dataset snapshots, not live availability or current market quotes. The imported sources do not provide verified street coordinates, so their map pins use neighborhood centers unless coordinates are later added. The cost trend chart continues to use dated `cost_items` contributions; these listing datasets do not provide price history.

## Importing `cost_items` snapshots from CSV

First apply `../migrations/20261219184500_add_cost_item_provenance.sql` and `../migrations/20261219184600_fix_cost_items_schema_and_rls.sql` so `cost_items` has `median_price`, `p25_price`, `p75_price`, `sample_size`, `observed_at`, `price_type`, nullable `avg_price`/`min_price`/`max_price`, the partial unique index `cost_items_snapshot_import_key`, and the restricted crowdsourced-only public INSERT RLS policy.

Use `scripts/import-cost-items.mjs` to validate, normalize, deduplicate, and convert CSV snapshots (for example, RentWise asking rents or official tariff sheets) into an idempotent SQL file:

```bash
# Validate only
node scripts/import-cost-items.mjs supabase/imports/cost_items_template.csv --dry-run

# Generate idempotent SQL (pass defaults if the CSV omits source/date/price_type)
node scripts/import-cost-items.mjs rentwise.csv \
  --source "RentWise Bangalore Rent Index (rentwise.devshipit.com), CC BY 4.0" \
  --price-type asking \
  --out supabase/migrations/20261219185000_import_rentwise_rent_index.sql

# Daily history snapshots (uses snapshot_date automatically as observed_at)
node scripts/import-cost-items.mjs supabase/imports/rent-history.csv \
  --source "RentWise Bangalore Rent Index (rentwise.devshipit.com), CC BY 4.0" \
  --price-type asking \
  --out supabase/migrations/20261219190000_import_rentwise_history.sql
```

Common column aliases are accepted automatically (`locality`/`neighborhood`/`location` → `area`, `avg_rent`/`price` → `avg_price`, `median_rent` → `median_price`, `listings`/`count`/`n` → `sample_size`, `date`/`month` → `observed_at`, `bhk` → `1BHK Rent`/`2BHK Rent`/`3BHK Rent` under `Housing`). Locality names are normalized via `src/lib/areas.ts` (`BTM` → `BTM Layout`, `Vijay Nagar` → `Vijayanagar`, `Yeshwantpur` → `Yeshwanthpur`, `Brookfield` → `Brookefield`, `Bengaluru` → `All Areas`).

Re-running the generated SQL updates matching `(area, category, item, unit, source, observed_at)` rows in place while keeping historical snapshots across different `observed_at` dates. Crowdsourced submissions omit `observed_at` and are never blocked by the unique index. Run generated SQL files via the Supabase SQL Editor or a server-side service role—never with the public anon key.
