-- ==============================================================================
-- Baseline dining costs ("Restaurant Meal for Two") aggregated from the
-- imported Zomato Bangalore Dataset (absin7/zomato-bangalore-dataset, CC0)
-- for the remaining expansion neighborhoods with >= 5 restaurants.
--
-- observed_at is intentionally NULL because the source dataset does not carry
-- per-listing observation dates. Idempotent via WHERE NOT EXISTS.
-- ==============================================================================
BEGIN;

INSERT INTO public.cost_items (
  category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, unit, area, source
)
SELECT
  'Food', 'Restaurant Meal for Two', 50, 1700, 423.91, 400, 250, 500, 447, NULL, 'listing_snapshot', 'meal for two', 'Bannerghatta Road', 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
WHERE NOT EXISTS (
  SELECT 1 FROM public.cost_items
  WHERE lower(btrim(area)) = lower(btrim('Bannerghatta Road'))
    AND lower(btrim(category)) = 'food'
    AND lower(btrim(item)) = 'restaurant meal for two'
    AND lower(btrim(unit)) = 'meal for two'
    AND source = 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
);

INSERT INTO public.cost_items (
  category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, unit, area, source
)
SELECT
  'Food', 'Restaurant Meal for Two', 100, 2200, 340.05, 250, 150, 450, 205, NULL, 'listing_snapshot', 'meal for two', 'Basavanagudi', 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
WHERE NOT EXISTS (
  SELECT 1 FROM public.cost_items
  WHERE lower(btrim(area)) = lower(btrim('Basavanagudi'))
    AND lower(btrim(category)) = 'food'
    AND lower(btrim(item)) = 'restaurant meal for two'
    AND lower(btrim(unit)) = 'meal for two'
    AND source = 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
);

INSERT INTO public.cost_items (
  category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, unit, area, source
)
SELECT
  'Food', 'Restaurant Meal for Two', 70, 1600, 381.84, 300, 250, 500, 697, NULL, 'listing_snapshot', 'meal for two', 'BTM Layout', 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
WHERE NOT EXISTS (
  SELECT 1 FROM public.cost_items
  WHERE lower(btrim(area)) = lower(btrim('BTM Layout'))
    AND lower(btrim(category)) = 'food'
    AND lower(btrim(item)) = 'restaurant meal for two'
    AND lower(btrim(unit)) = 'meal for two'
    AND source = 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
);

INSERT INTO public.cost_items (
  category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, unit, area, source
)
SELECT
  'Food', 'Restaurant Meal for Two', 100, 900, 388.28, 400, 300, 500, 64, NULL, 'listing_snapshot', 'meal for two', 'Hennur', 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
WHERE NOT EXISTS (
  SELECT 1 FROM public.cost_items
  WHERE lower(btrim(area)) = lower(btrim('Hennur'))
    AND lower(btrim(category)) = 'food'
    AND lower(btrim(item)) = 'restaurant meal for two'
    AND lower(btrim(unit)) = 'meal for two'
    AND source = 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
);

INSERT INTO public.cost_items (
  category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, unit, area, source
)
SELECT
  'Food', 'Restaurant Meal for Two', 200, 500, 346.15, 350, 300, 400, 13, NULL, 'listing_snapshot', 'meal for two', 'KR Puram', 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
WHERE NOT EXISTS (
  SELECT 1 FROM public.cost_items
  WHERE lower(btrim(area)) = lower(btrim('KR Puram'))
    AND lower(btrim(category)) = 'food'
    AND lower(btrim(item)) = 'restaurant meal for two'
    AND lower(btrim(unit)) = 'meal for two'
    AND source = 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
);

INSERT INTO public.cost_items (
  category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, unit, area, source
)
SELECT
  'Food', 'Restaurant Meal for Two', 100, 1800, 408.67, 350, 250, 500, 225, NULL, 'listing_snapshot', 'meal for two', 'Rajajinagar', 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
WHERE NOT EXISTS (
  SELECT 1 FROM public.cost_items
  WHERE lower(btrim(area)) = lower(btrim('Rajajinagar'))
    AND lower(btrim(category)) = 'food'
    AND lower(btrim(item)) = 'restaurant meal for two'
    AND lower(btrim(unit)) = 'meal for two'
    AND source = 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
);

INSERT INTO public.cost_items (
  category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, unit, area, source
)
SELECT
  'Food', 'Restaurant Meal for Two', 80, 900, 363.04, 300, 250, 425, 56, NULL, 'listing_snapshot', 'meal for two', 'Vijayanagar', 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
WHERE NOT EXISTS (
  SELECT 1 FROM public.cost_items
  WHERE lower(btrim(area)) = lower(btrim('Vijayanagar'))
    AND lower(btrim(category)) = 'food'
    AND lower(btrim(item)) = 'restaurant meal for two'
    AND lower(btrim(unit)) = 'meal for two'
    AND source = 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
);

INSERT INTO public.cost_items (
  category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, unit, area, source
)
SELECT
  'Food', 'Restaurant Meal for Two', 100, 1200, 418.84, 400, 300, 500, 69, NULL, 'listing_snapshot', 'meal for two', 'Yeshwanthpur', 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
WHERE NOT EXISTS (
  SELECT 1 FROM public.cost_items
  WHERE lower(btrim(area)) = lower(btrim('Yeshwanthpur'))
    AND lower(btrim(category)) = 'food'
    AND lower(btrim(item)) = 'restaurant meal for two'
    AND lower(btrim(unit)) = 'meal for two'
    AND source = 'Kaggle: absin7/zomato-bangalore-dataset (CC0), aggregated'
);

COMMIT;
