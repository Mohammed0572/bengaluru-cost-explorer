import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

export interface RestaurantListing {
  name: string;
  address: string;
  location: string;
  rating: number | null;
  votes: number;
  cost_for_two: number;
  cuisines: string;
  rest_type: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface PropertyListing {
  area: number;
  location: string;
  bhk: number;
  bath: number;
  property_type: string;
  price: number;
  latitude?: number | null;
  longitude?: number | null;
}

export interface RestaurantFilters {
  cuisine?: string;
  minRating?: number | null;
  maxCost?: number | null;
  sortBy?: "rating_desc" | "votes_desc" | "cost_asc";
}

export interface PropertyFilters {
  bhk?: number | null;
  propertyType?: string;
  maxPrice?: number | null;
  sortBy?: "price_desc" | "price_asc" | "psf_asc";
}

export const fallbackRestaurants: RestaurantListing[] = [
  { name: "CTR Shri Sagar", address: "7th Cross Road, Malleswaram", location: "Malleswaram", rating: 4.6, votes: 12480, cost_for_two: 250, cuisines: "South Indian, Breakfast", rest_type: "Quick Bites" },
  { name: "Meghana Foods", address: "Koramangala 5th Block", location: "Koramangala", rating: 4.4, votes: 18930, cost_for_two: 700, cuisines: "Biryani, Andhra, North Indian", rest_type: "Casual Dining" },
  { name: "Toit", address: "100 Feet Road, Indiranagar", location: "Indiranagar", rating: 4.5, votes: 21500, cost_for_two: 2000, cuisines: "Continental, Pizza, Beverages", rest_type: "Pub" },
  { name: "Rameshwaram Cafe", address: "JP Nagar and Indiranagar", location: "Indiranagar", rating: 4.3, votes: 9800, cost_for_two: 300, cuisines: "South Indian, Snacks", rest_type: "Quick Bites" },
  { name: "Truffles", address: "80 Feet Road, Koramangala", location: "Koramangala", rating: 4.2, votes: 15420, cost_for_two: 900, cuisines: "Cafe, Burgers, Continental", rest_type: "Cafe" },
  { name: "Windmills Craftworks", address: "Whitefield Main Road", location: "Whitefield", rating: 4.4, votes: 7340, cost_for_two: 2500, cuisines: "Continental, North Indian, Craft Beer", rest_type: "Microbrewery" },
];

export const fallbackProperties: PropertyListing[] = [
  { area: 650, location: "Indiranagar", bhk: 1, bath: 1, property_type: "Apartment", price: 18000000 },
  { area: 1180, location: "Indiranagar", bhk: 2, bath: 2, property_type: "Apartment", price: 32000000 },
  { area: 1250, location: "Koramangala", bhk: 2, bath: 2, property_type: "Apartment", price: 28500000 },
  { area: 1680, location: "Koramangala", bhk: 3, bath: 3, property_type: "Apartment", price: 42000000 },
  { area: 1450, location: "Whitefield", bhk: 3, bath: 2, property_type: "Apartment", price: 18500000 },
  { area: 2100, location: "Whitefield", bhk: 4, bath: 4, property_type: "Villa", price: 38000000 },
  { area: 980, location: "HSR Layout", bhk: 2, bath: 2, property_type: "Apartment", price: 17500000 },
  { area: 1550, location: "Jayanagar", bhk: 3, bath: 3, property_type: "Apartment", price: 36000000 },
  { area: 760, location: "Malleswaram", bhk: 1, bath: 1, property_type: "Apartment", price: 15000000 },
];

export const filterByLocation = <T extends { location: string }>(items: T[], area: string) => {
  const query = area.trim().toLowerCase();
  if (!query) return items;
  return items.filter((item) => item.location.toLowerCase().includes(query));
};

const WIN1252_EXTRA: Record<number, number> = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88, 0x2030: 0x89, 0x0160: 0x8a,
  0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92,
  0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b, 0x0153: 0x9c,
  0x017e: 0x9e, 0x0178: 0x9f,
};

const C1_TO_WIN1252: Record<number, string> = {
  0x80: "€", 0x82: "‚", 0x83: "ƒ", 0x84: "„", 0x85: "…", 0x86: "†", 0x87: "‡",
  0x88: "ˆ", 0x89: "‰", 0x8a: "Š", 0x8b: "‹", 0x8c: "Œ", 0x8e: "Ž", 0x91: "‘",
  0x92: "’", 0x93: "“", 0x94: "”", 0x95: "•", 0x96: "–", 0x97: "—", 0x98: "˜",
  0x99: "™", 0x9a: "š", 0x9b: "›", 0x9c: "œ", 0x9e: "ž", 0x9f: "Ÿ",
};

// Matches common lead characters produced when UTF-8 bytes are decoded as Latin-1/Windows-1252.
const MOJIBAKE_HINT_RE = /[ÃÂâ€ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/;

function decodeStrictUtf8(bytes: number[]): string | null {
  let out = "";
  for (let i = 0; i < bytes.length; ) {
    const b1 = bytes[i];
    if (b1 < 0x80) {
      out += String.fromCharCode(b1);
      i += 1;
      continue;
    }
    if (b1 >= 0xc2 && b1 <= 0xdf) {
      if (i + 1 >= bytes.length) return null;
      const b2 = bytes[i + 1];
      if ((b2 & 0xc0) !== 0x80) return null;
      out += String.fromCodePoint(((b1 & 0x1f) << 6) | (b2 & 0x3f));
      i += 2;
      continue;
    }
    if (b1 >= 0xe0 && b1 <= 0xef) {
      if (i + 2 >= bytes.length) return null;
      const b2 = bytes[i + 1];
      const b3 = bytes[i + 2];
      if ((b2 & 0xc0) !== 0x80 || (b3 & 0xc0) !== 0x80) return null;
      const cp = ((b1 & 0x0f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f);
      if (cp < 0x800 || (cp >= 0xd800 && cp <= 0xdfff)) return null;
      out += String.fromCodePoint(cp);
      i += 3;
      continue;
    }
    if (b1 >= 0xf0 && b1 <= 0xf4) {
      if (i + 3 >= bytes.length) return null;
      const b2 = bytes[i + 1];
      const b3 = bytes[i + 2];
      const b4 = bytes[i + 3];
      if ((b2 & 0xc0) !== 0x80 || (b3 & 0xc0) !== 0x80 || (b4 & 0xc0) !== 0x80) return null;
      const cp = ((b1 & 0x07) << 18) | ((b2 & 0x3f) << 12) | ((b3 & 0x3f) << 6) | (b4 & 0x3f);
      if (cp < 0x10000 || cp > 0x10ffff) return null;
      out += String.fromCodePoint(cp);
      i += 4;
      continue;
    }
    return null;
  }
  return out;
}

/**
 * Repairs single- and multi-pass UTF-8-as-Latin-1/Windows-1252 mojibake
 * present in imported dataset strings while leaving valid text untouched.
 */
export function repairMojibake(value: string): string {
  if (!value) return value;
  let current = value;
  for (let pass = 0; pass < 8; pass += 1) {
    if (!MOJIBAKE_HINT_RE.test(current)) break;
    const bytes: number[] = [];
    let valid = true;
    for (let i = 0; i < current.length; i += 1) {
      const code = current.charCodeAt(i);
      if (code <= 0xff) {
        bytes.push(code);
      } else if (WIN1252_EXTRA[code] !== undefined) {
        bytes.push(WIN1252_EXTRA[code]);
      } else {
        valid = false;
        break;
      }
    }
    if (!valid) break;
    const decoded = decodeStrictUtf8(bytes);
    if (!decoded || decoded === current) break;
    current = decoded;
  }
  return current.replace(/[\u0080-\u009f]/g, (ch) => C1_TO_WIN1252[ch.charCodeAt(0)] ?? "");
}

const normalizeRestaurant = (r: {
  name: string;
  address?: string | null;
  location: string;
  rating: number | null;
  votes: number | string;
  cost_for_two: number | string;
  cuisines?: string | null;
  rest_type?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
}): RestaurantListing => ({
  name: repairMojibake(r.name),
  address: repairMojibake(r.address ?? ""),
  location: repairMojibake(r.location),
  rating: r.rating,
  votes: Number(r.votes),
  cost_for_two: Number(r.cost_for_two),
  cuisines: repairMojibake(r.cuisines ?? ""),
  rest_type: repairMojibake(r.rest_type ?? ""),
  latitude: r.latitude == null ? null : Number(r.latitude),
  longitude: r.longitude == null ? null : Number(r.longitude),
});

const normalizeProperty = (p: {
  area: number | string;
  location: string;
  bhk: number | string;
  bath: number | string;
  property_type: string;
  price: number | string;
  latitude?: number | string | null;
  longitude?: number | string | null;
}): PropertyListing => ({
  area: Number(p.area),
  location: repairMojibake(p.location),
  bhk: Number(p.bhk),
  bath: Number(p.bath),
  property_type: repairMojibake(p.property_type),
  price: Number(p.price),
  latitude: p.latitude == null ? null : Number(p.latitude),
  longitude: p.longitude == null ? null : Number(p.longitude),
});

function applyRestaurantFilters(items: RestaurantListing[], filters: RestaurantFilters = {}): RestaurantListing[] {
  const cuisineQuery = filters.cuisine?.trim().toLowerCase() ?? "";
  const filtered = items.filter((item) => {
    if (cuisineQuery && !item.cuisines.toLowerCase().includes(cuisineQuery)) return false;
    if (filters.minRating != null && (item.rating == null || item.rating < filters.minRating)) return false;
    if (filters.maxCost != null && (item.cost_for_two <= 0 || item.cost_for_two > filters.maxCost)) return false;
    return true;
  });

  const sortBy = filters.sortBy ?? "rating_desc";
  return [...filtered].sort((a, b) => {
    if (sortBy === "cost_asc") {
      return (a.cost_for_two || Number.MAX_SAFE_INTEGER) - (b.cost_for_two || Number.MAX_SAFE_INTEGER)
        || (b.rating ?? -1) - (a.rating ?? -1);
    }
    if (sortBy === "votes_desc") {
      return b.votes - a.votes || (b.rating ?? -1) - (a.rating ?? -1);
    }
    return (b.rating ?? -1) - (a.rating ?? -1) || b.votes - a.votes || a.name.localeCompare(b.name);
  });
}

function applyPropertyFilters(items: PropertyListing[], filters: PropertyFilters = {}): PropertyListing[] {
  const typeQuery = filters.propertyType?.trim().toLowerCase() ?? "";
  const filtered = items.filter((item) => {
    if (filters.bhk != null && (filters.bhk >= 4 ? item.bhk < 4 : item.bhk !== filters.bhk)) return false;
    if (typeQuery && item.property_type.trim().toLowerCase() !== typeQuery) return false;
    if (filters.maxPrice != null && item.price > filters.maxPrice) return false;
    return true;
  });

  const sortBy = filters.sortBy ?? "price_desc";
  return [...filtered].sort((a, b) => {
    if (sortBy === "price_asc") return a.price - b.price || a.area - b.area;
    if (sortBy === "psf_asc") {
      const aPsf = a.area > 0 ? a.price / a.area : Number.MAX_SAFE_INTEGER;
      const bPsf = b.area > 0 ? b.price / b.area : Number.MAX_SAFE_INTEGER;
      return aPsf - bPsf;
    }
    return b.price - a.price || a.location.localeCompare(b.location);
  });
}

/**
 * Fetch restaurants from Supabase, falling back to the Express /api endpoint,
 * and then to hardcoded fallback data.
 */
export const fetchRestaurants = async (
  area = "",
  limit = 50,
  page = 1,
  filters: RestaurantFilters = {},
): Promise<RestaurantListing[]> => {
  const sortBy = filters.sortBy ?? "rating_desc";
  // 1. Try Supabase
  if (isSupabaseConfigured) {
    try {
      const buildQuery = (withCoords: boolean) => {
        let query = withCoords
          ? supabase.from("restaurants").select("name, address, location, rating, votes, cost_for_two, cuisines, rest_type, latitude, longitude")
          : supabase.from("restaurants").select("name, address, location, rating, votes, cost_for_two, cuisines, rest_type");
        if (sortBy === "cost_asc") {
          query = query.order("cost_for_two", { ascending: true }).order("rating", { ascending: false, nullsFirst: false });
        } else if (sortBy === "votes_desc") {
          query = query.order("votes", { ascending: false }).order("rating", { ascending: false, nullsFirst: false });
        } else {
          query = query.order("rating", { ascending: false, nullsFirst: false }).order("votes", { ascending: false });
        }
        query = query.order("name", { ascending: true }).order("location", { ascending: true });
        if (area) query = query.ilike("location", `%${area}%`);
        if (filters.cuisine?.trim()) query = query.ilike("cuisines", `%${filters.cuisine.trim()}%`);
        if (filters.minRating != null) query = query.gte("rating", filters.minRating);
        if (filters.maxCost != null) query = query.gt("cost_for_two", 0).lte("cost_for_two", filters.maxCost);
        return query.range((page - 1) * limit, page * limit - 1);
      };

      const withCoords = await buildQuery(true);
      const { data, error } =
        withCoords.error?.message.includes("latitude") || withCoords.error?.message.includes("longitude")
          ? await buildQuery(false)
          : withCoords;

      // An empty successful response is the end of this source's results,
      // not a reason to substitute sample restaurants from another source.
      if (!error && data) {
        return data.map(normalizeRestaurant);
      }
    } catch {
      // fall through to API
    }
  }

  // 2. Try Express API (only when no extra filters are active, since the minimal API only filters by area)
  const hasExtraFilters = Boolean(filters.cuisine?.trim() || filters.minRating != null || filters.maxCost != null || (filters.sortBy && filters.sortBy !== "rating_desc"));
  if (!hasExtraFilters) {
    try {
      const res = await fetch(
        `/api/restaurants?area=${encodeURIComponent(area)}&limit=${limit}&page=${page}`,
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        return data.map(normalizeRestaurant);
      }
    } catch {
      // fall through to fallback
    }
  }

  // 3. Hardcoded fallback
  const filteredFallback = applyRestaurantFilters(filterByLocation(fallbackRestaurants, area), filters);
  const start = (page - 1) * limit;
  return filteredFallback.slice(start, start + limit);
};

export const fetchAllRestaurants = async (area = "", filters: RestaurantFilters = {}): Promise<RestaurantListing[]> => {
  const pageSize = 1000;
  const listings: RestaurantListing[] = [];
  for (let page = 1; ; page += 1) {
    const batch = await fetchRestaurants(area, pageSize, page, filters);
    listings.push(...batch);
    if (batch.length < pageSize) return listings;
  }
};

/**
 * Fetch real-estate listings from Supabase, falling back to the Express /api
 * endpoint, and then to hardcoded fallback data.
 */
export const fetchProperties = async (
  area = "",
  limit = 50,
  page = 1,
  filters: PropertyFilters = {},
): Promise<PropertyListing[]> => {
  const sortBy = filters.sortBy ?? "price_desc";
  const needsClientPsfSort = sortBy === "psf_asc";

  // 1. Try Supabase
  if (isSupabaseConfigured) {
    try {
      const buildQuery = (withCoords: boolean) => {
        let query = withCoords
          ? supabase.from("real_estate").select("area, location, bhk, bath, property_type, price, latitude, longitude")
          : supabase.from("real_estate").select("area, location, bhk, bath, property_type, price");
        query = sortBy === "price_asc"
          ? query.order("price", { ascending: true })
          : query.order("price", { ascending: false });
        query = query.order("location", { ascending: true }).order("bhk", { ascending: true }).order("area", { ascending: true });
        if (area) query = query.ilike("location", `%${area}%`);
        if (filters.bhk != null) {
          query = filters.bhk >= 4 ? query.gte("bhk", 4) : query.eq("bhk", filters.bhk);
        }
        if (filters.propertyType?.trim()) query = query.ilike("property_type", filters.propertyType.trim());
        if (filters.maxPrice != null) query = query.lte("price", filters.maxPrice);
        if (!needsClientPsfSort) {
          query = query.range((page - 1) * limit, page * limit - 1);
        } else {
          query = query.range(0, 1999);
        }
        return query;
      };

      const withCoords = await buildQuery(true);
      const { data, error } =
        withCoords.error?.message.includes("latitude") || withCoords.error?.message.includes("longitude")
          ? await buildQuery(false)
          : withCoords;

      if (!error && data) {
        const normalized = data.map(normalizeProperty);
        if (needsClientPsfSort) {
          const sorted = applyPropertyFilters(normalized, filters);
          const start = (page - 1) * limit;
          return sorted.slice(start, start + limit);
        }
        return normalized;
      }
    } catch {
      // fall through to API
    }
  }

  // 2. Try Express API (only when no extra filters are active)
  const hasExtraFilters = Boolean(filters.bhk != null || filters.propertyType?.trim() || filters.maxPrice != null || (filters.sortBy && filters.sortBy !== "price_desc"));
  if (!hasExtraFilters) {
    try {
      const res = await fetch(
        `/api/real-estate?area=${encodeURIComponent(area)}&limit=${limit}&page=${page}`,
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        return data.map(normalizeProperty);
      }
    } catch {
      // fall through to fallback
    }
  }

  // 3. Hardcoded fallback
  const filteredFallback = applyPropertyFilters(filterByLocation(fallbackProperties, area), filters);
  const start = (page - 1) * limit;
  return filteredFallback.slice(start, start + limit);
};

export const fetchAllProperties = async (area = "", filters: PropertyFilters = {}): Promise<PropertyListing[]> => {
  if (filters.sortBy === "psf_asc") {
    return fetchProperties(area, 2000, 1, filters);
  }
  const pageSize = 1000;
  const listings: PropertyListing[] = [];
  for (let page = 1; ; page += 1) {
    const batch = await fetchProperties(area, pageSize, page, filters);
    listings.push(...batch);
    if (batch.length < pageSize) return listings;
  }
};
