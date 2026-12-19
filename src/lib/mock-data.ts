import { normalizeArea } from "@/lib/areas";
import { priceUnit } from "@/lib/prices";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

export interface CostItem {
  id: string;
  category: string;
  item: string;
  avg_price: number | null;
  min_price?: number | null;
  max_price?: number | null;
  median_price?: number | null;
  p25_price?: number | null;
  p75_price?: number | null;
  sample_size?: number | null;
  observed_at?: string | null;
  price_type?: string | null;
  source?: string | null;
  unit: string;
  area: string;
  created_at: string;
}

// Offline examples from the bundled 20261219185000 RentWise snapshot (CC BY 4.0).
const sampleRents: Array<[string, number, number, number, number]> = [
  ["Indiranagar", 20000, 38, 35500, 38],
  ["Halasuru", 12000, 5, 21500, 4],
  ["Banashankari", 24000, 3, 36500, 6],
  ["Hebbal", 10000, 42, 20000, 68],
  ["Marathahalli", 15000, 65, 25500, 64],
  ["Whitefield", 31250, 4, 55000, 17],
  ["Electronic City", 11000, 75, 23000, 60],
];

export const generateMockData = (): CostItem[] => {
  return [
    ...sampleRents.flatMap(([area, one, n1, two, n2]) =>
      [one, two].map((median_price, i) => ({
        id: `sample-${area}-${i}`, area, item: `${i + 1}BHK Rent`, category: "Housing",
        median_price, avg_price: null, unit: "month", sample_size: i ? n2 : n1,
        source: "RentWise Bangalore Rent Index (CC BY 4.0)", price_type: "asking",
        observed_at: "2026-12-19", created_at: "2026-12-19T00:00:00Z",
      })),
    ),
    { id: "2", category: "Housing", item: "2BHK Rent", avg_price: 35000, unit: "month", area: "Koramangala", created_at: "2026-05-02T10:00:00Z" },
    { id: "4", category: "Housing", item: "PG Accommodation", avg_price: 12000, unit: "month", area: "HSR Layout", created_at: "2026-05-04T10:00:00Z" },
    { id: "5", category: "Food", item: "Filter Coffee", avg_price: 30, unit: "cup", area: "Malleswaram", created_at: "2026-05-05T10:00:00Z" },
    { id: "6", category: "Food", item: "Masala Dosa", avg_price: 60, unit: "plate", area: "Jayanagar", created_at: "2026-05-06T10:00:00Z" },
    { id: "7", category: "Food", item: "Lunch Thali", avg_price: 150, unit: "meal", area: "Koramangala", created_at: "2026-05-07T10:00:00Z" },
    { id: "8", category: "Transportation", item: "Metro Pass", avg_price: 1500, unit: "month", area: "All Areas", created_at: "2026-05-08T10:00:00Z" },
    { id: "9", category: "Transportation", item: "Auto Ride (5km)", avg_price: 100, unit: "ride", area: "Indiranagar", created_at: "2026-05-09T10:00:00Z" },
    { id: "10", category: "Utilities", item: "Electricity", avg_price: 1200, unit: "month", area: "Whitefield", created_at: "2026-05-10T10:00:00Z" },
    { id: "11", category: "Utilities", item: "Internet (100Mbps)", avg_price: 999, unit: "month", area: "HSR Layout", created_at: "2026-05-11T10:00:00Z" },
    { id: "12", category: "Entertainment", item: "Movie Ticket", avg_price: 350, unit: "ticket", area: "MG Road", created_at: "2026-05-12T10:00:00Z" },
    { id: "13", category: "Entertainment", item: "Pub Cover Charge", avg_price: 1500, unit: "person", area: "Indiranagar", created_at: "2026-05-13T10:00:00Z" },
  ];
};

const samplePrices = () => ({ items: generateMockData().reverse(), sample: true });

export const fetchCostData = async () => {
  if (!isSupabaseConfigured) {
    return samplePrices();
  }

  try {
    const pageSize = 1000;
    const rows: Record<string, unknown>[] = [];
    let schemaTier: "full" | "provenance" | "legacy" = "full";

    for (let page = 0; ; page += 1) {
      const from = page * pageSize;
      const to = from + pageSize - 1;
      const columns =
        schemaTier === "full"
          ? "id, category, item, min_price, max_price, avg_price, median_price, p25_price, p75_price, sample_size, observed_at, price_type, source, unit, area, created_at"
          : schemaTier === "provenance"
            ? "id, category, item, min_price, max_price, avg_price, median_price, sample_size, observed_at, price_type, source, unit, area, created_at"
            : "id, category, item, min_price, max_price, avg_price, source, unit, area, created_at";

      const result = await supabase
        .from("cost_items")
        .select(columns)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (result.error && schemaTier === "full" && /(p25_price|p75_price)/.test(result.error.message)) {
        schemaTier = "provenance";
        page -= 1;
        continue;
      }

      if (
        result.error &&
        schemaTier === "provenance" &&
        /(median_price|sample_size|observed_at|price_type)/.test(result.error.message)
      ) {
        schemaTier = "legacy";
        page -= 1;
        continue;
      }

      if (result.error) throw result.error;
      const batch = (result.data ?? []) as unknown as Record<string, unknown>[];
      rows.push(...batch);
      if (batch.length < pageSize) break;
    }

    if (rows.length > 0) {
      const items: CostItem[] = rows
        .filter((row) => row.median_price != null || row.avg_price != null)
        .map((row) => ({
          id: String(row.id),
          category: String(row.category),
          item: String(row.item),
          avg_price: row.avg_price != null ? Number(row.avg_price) : null,
          min_price: row.min_price != null ? Number(row.min_price) : null,
          max_price: row.max_price != null ? Number(row.max_price) : null,
          median_price: row.median_price != null ? Number(row.median_price) : null,
          p25_price: row.p25_price != null ? Number(row.p25_price) : null,
          p75_price: row.p75_price != null ? Number(row.p75_price) : null,
          sample_size: row.sample_size != null ? Number(row.sample_size) : null,
          observed_at: typeof row.observed_at === "string" ? row.observed_at : null,
          price_type: typeof row.price_type === "string" ? row.price_type : null,
          source: typeof row.source === "string" ? row.source : null,
          unit: priceUnit(typeof row.unit === "string" ? row.unit : null),
          area: normalizeArea(typeof row.area === "string" ? row.area : null),
          created_at: String(row.created_at),
        }));
      return { items, sample: false };
    }

    // Supabase returned no rows — use mock data
    return samplePrices();
  } catch (err) {
    console.warn("Supabase fetch failed, using mock data:", err);
    return samplePrices();
  }
};
