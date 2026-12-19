-- ==============================================================================
-- Add provenance metadata and snapshot deduplication index to public.cost_items
-- ==============================================================================

ALTER TABLE public.cost_items
  ADD COLUMN IF NOT EXISTS median_price NUMERIC(12, 2),
  ADD COLUMN IF NOT EXISTS sample_size INTEGER,
  ADD COLUMN IF NOT EXISTS observed_at DATE,
  ADD COLUMN IF NOT EXISTS price_type TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'cost_items_sample_size_positive'
      AND conrelid = 'public.cost_items'::regclass
  ) THEN
    ALTER TABLE public.cost_items
      ADD CONSTRAINT cost_items_sample_size_positive
      CHECK (sample_size IS NULL OR sample_size > 0);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_cost_items_observed_at
  ON public.cost_items (observed_at DESC)
  WHERE observed_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_cost_items_source
  ON public.cost_items (source);

-- Partial unique index for dated snapshot imports (e.g. CSV/RentWise/official tariffs).
-- Crowdsourced submissions omit observed_at so multiple users can report the same item.
CREATE UNIQUE INDEX IF NOT EXISTS cost_items_snapshot_import_key
  ON public.cost_items (
    lower(btrim(area)),
    lower(btrim(category)),
    lower(btrim(item)),
    lower(btrim(unit)),
    lower(btrim(source)),
    observed_at
  )
  WHERE observed_at IS NOT NULL;
