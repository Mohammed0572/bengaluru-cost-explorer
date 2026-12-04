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
