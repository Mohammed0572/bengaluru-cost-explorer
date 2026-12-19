-- ==============================================================================
-- Fix cost_items statistic fidelity (p25/p75 vs min/max, nullable avg_price),
-- backfill existing RentWise rows, and restrict public INSERT RLS policy.
-- ==============================================================================

ALTER TABLE public.cost_items
  ADD COLUMN IF NOT EXISTS p25_price NUMERIC(12, 2),
  ADD COLUMN IF NOT EXISTS p75_price NUMERIC(12, 2);

ALTER TABLE public.cost_items
  ALTER COLUMN min_price DROP DEFAULT,
  ALTER COLUMN min_price DROP NOT NULL,
  ALTER COLUMN max_price DROP DEFAULT,
  ALTER COLUMN max_price DROP NOT NULL,
  ALTER COLUMN avg_price DROP DEFAULT,
  ALTER COLUMN avg_price DROP NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'cost_items_price_present'
      AND conrelid = 'public.cost_items'::regclass
  ) THEN
    ALTER TABLE public.cost_items
      ADD CONSTRAINT cost_items_price_present
      CHECK (avg_price IS NOT NULL OR median_price IS NOT NULL);
  END IF;
END $$;

-- Reclassify previously imported RentWise rows that stored p25/p75 in min/max
-- and copied median_rent_inr into avg_price.
UPDATE public.cost_items
SET
  p25_price = COALESCE(p25_price, min_price),
  p75_price = COALESCE(p75_price, max_price),
  min_price = NULL,
  max_price = NULL,
  avg_price = NULL
WHERE source LIKE 'RentWise%'
  AND p25_price IS NULL
  AND p75_price IS NULL
  AND median_price IS NOT NULL
  AND avg_price = median_price;

-- Restrict anonymous/public inserts to crowdsourced records without snapshot metadata.
DROP POLICY IF EXISTS "Anyone can submit cost items" ON public.cost_items;
DROP POLICY IF EXISTS "Anyone can contribute cost items" ON public.cost_items;
CREATE POLICY "Anyone can contribute cost items"
  ON public.cost_items FOR INSERT
  WITH CHECK (
    source = 'crowdsourced'
    AND observed_at IS NULL
    AND sample_size IS NULL
    AND median_price IS NULL
    AND p25_price IS NULL
    AND p75_price IS NULL
    AND (price_type IS NULL OR price_type = 'crowdsourced')
    AND avg_price IS NOT NULL
    AND avg_price >= 0
    AND length(btrim(category)) > 0
    AND length(btrim(item)) > 0
    AND length(btrim(unit)) > 0
    AND length(btrim(area)) > 0
  );
