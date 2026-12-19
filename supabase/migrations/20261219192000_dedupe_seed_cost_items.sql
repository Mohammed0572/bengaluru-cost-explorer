-- ==============================================================================
-- Remove exact duplicate baseline seed rows (source = 'seed') from cost_items.
-- Keeps the earliest row per (area, category, item, unit, min_price, max_price,
-- avg_price) and leaves all RentWise and crowdsourced rows untouched.
-- ==============================================================================
BEGIN;

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY
        lower(btrim(area)),
        lower(btrim(category)),
        lower(btrim(item)),
        lower(btrim(unit)),
        min_price,
        max_price,
        avg_price
      ORDER BY created_at ASC, id ASC
    ) AS rn
  FROM public.cost_items
  WHERE source = 'seed'
)
DELETE FROM public.cost_items AS ci
USING ranked
WHERE ci.id = ranked.id
  AND ranked.rn > 1;

COMMIT;
