export const BENGALURU_CENTER: [number, number] = [12.9716, 77.5946];

export const NEIGHBORHOOD_COORDINATES: Record<string, [number, number]> = {
  // Core
  "Indiranagar": [12.9784, 77.6408],
  "Koramangala": [12.9352, 77.6245],
  "Whitefield": [12.9698, 77.7500],
  "HSR Layout": [12.9116, 77.6389],
  "Malleswaram": [13.0031, 77.5643],
  "Jayanagar": [12.9250, 77.5938],
  "MG Road": [12.9756, 77.6066],
  "Electronic City": [12.8399, 77.6770],
  "Marathahalli": [12.9591, 77.6974],
  // North
  "Hebbal": [13.0358, 77.5970],
  "Yelahanka": [13.1007, 77.5963],
  "Thanisandra": [13.0558, 77.6327],
  "Hennur": [13.0345, 77.6387],
  "Jakkur": [13.0762, 77.6041],
  // South
  "BTM Layout": [12.9166, 77.6101],
  "JP Nagar": [12.9077, 77.5857],
  "Banashankari": [12.9255, 77.5468],
  "Bannerghatta Road": [12.8936, 77.5979],
  "Basavanagudi": [12.9406, 77.5738],
  // East
  "Bellandur": [12.9259, 77.6762],
  "Sarjapur Road": [12.9105, 77.6858],
  "KR Puram": [13.0075, 77.6959],
  "Mahadevapura": [12.9912, 77.6874],
  "Brookefield": [12.9698, 77.7161],
  // West
  "Rajajinagar": [12.9982, 77.5530],
  "Vijayanagar": [12.9719, 77.5305],
  "Nagarbhavi": [12.9597, 77.5117],
  "Kengeri": [12.9077, 77.4848],
  "Yeshwanthpur": [13.0285, 77.5409],
  // Central extras seen in seed/listing datasets
  "Ashok Nagar": [12.9699, 77.6033],
  "Halasuru": [12.9817, 77.6285],
  "Lalbagh": [12.9507, 77.5848],
  "Residency Road": [12.9719, 77.6012],
  // Additional RentWise index localities
  "Adarsh Palm Retreat": [12.9228, 77.6844],
  "AECS Layout": [12.9631, 77.7155],
  "Chinnapanna Halli": [12.9636, 77.7107],
  "Cholanayakanahalli": [13.0289, 77.5881],
  "Doddanagamangala": [12.8634, 77.6695],
  "EPIP Zone": [12.9791, 77.7158],
  "Green Glen Layout": [12.9255, 77.6696],
  "Haralur": [12.9056, 77.6615],
  "Kanaka Nagar": [13.0342, 77.6085],
  "Kasavanahalli": [12.9089, 77.6743],
  "Kundalahalli": [12.9667, 77.7113],
  "Manorayanapalya": [13.0319, 77.5964],
  "Munnekollal": [12.9562, 77.7119],
  "RT Nagar": [13.0206, 77.5979],
  "Sultan Palya": [13.0320, 77.6042],
  "Varthur": [12.9394, 77.7429],
};

// Maps lowercased spelling variants and abbreviations to canonical locality names.
export const AREA_ALIASES: Record<string, string> = {
  "all areas": "All Areas",
  "all neighborhoods": "All Areas",
  "bangalore": "All Areas",
  "bengaluru": "All Areas",
  "citywide": "All Areas",
  "btm": "BTM Layout",
  "btm layout": "BTM Layout",
  "brookfield": "Brookefield",
  "brookefield": "Brookefield",
  "e city": "Electronic City",
  "ecity": "Electronic City",
  "electronic city phase 1": "Electronic City",
  "electronic city phase 2": "Electronic City",
  "hsr": "HSR Layout",
  "hsr layout": "HSR Layout",
  "halasuru": "Halasuru",
  "ulsoor": "Halasuru",
  "j p nagar": "JP Nagar",
  "j.p. nagar": "JP Nagar",
  "jp nagar": "JP Nagar",
  "k r puram": "KR Puram",
  "kr puram": "KR Puram",
  "krishnarajapuram": "KR Puram",
  "m g road": "MG Road",
  "mg road": "MG Road",
  "malleshwaram": "Malleswaram",
  "malleswaram": "Malleswaram",
  "nagarabhavi": "Nagarbhavi",
  "nagarbhavi": "Nagarbhavi",
  "sarjapur": "Sarjapur Road",
  "sarjapur road": "Sarjapur Road",
  "vijay nagar": "Vijayanagar",
  "vijayanagar": "Vijayanagar",
  "yeshwantpur": "Yeshwanthpur",
  "yeshwanthpur": "Yeshwanthpur",
};

const CANONICAL_BY_LOWER: Record<string, string> = Object.fromEntries(
  Object.keys(NEIGHBORHOOD_COORDINATES).map((name) => [name.toLowerCase(), name]),
);

const COORDS_LOOKUP_KEYS = Object.keys(NEIGHBORHOOD_COORDINATES).sort((a, b) => b.length - a.length);
const ALIAS_LOOKUP_KEYS = Object.keys(AREA_ALIASES).sort((a, b) => b.length - a.length);

function cleanKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Normalizes a neighborhood name to its canonical display form while keeping
 * unknown locality names trimmed and intact.
 */
export function normalizeArea(value: string | null | undefined): string {
  const cleaned = (value ?? "").trim().replace(/\s+/g, " ");
  if (!cleaned) return "All Areas";
  const key = cleaned.toLowerCase();
  return AREA_ALIASES[key] ?? CANONICAL_BY_LOWER[key] ?? cleaned;
}

function containsToken(haystack: string, needle: string): boolean {
  if (needle.length > 4) return haystack.includes(needle);
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`).test(haystack);
}

/**
 * Resolves approximate neighborhood center coordinates for a locality string,
 * checking exact aliases first and falling back to central Bengaluru.
 */
export function coordinatesForArea(location: string): [number, number] {
  const key = cleanKey(location);
  if (!key) return BENGALURU_CENTER;

  const exactCanonical = AREA_ALIASES[key] ?? CANONICAL_BY_LOWER[key];
  if (exactCanonical && NEIGHBORHOOD_COORDINATES[exactCanonical]) {
    return NEIGHBORHOOD_COORDINATES[exactCanonical];
  }

  const aliasMatch = ALIAS_LOOKUP_KEYS.find((alias) => {
    const canonical = AREA_ALIASES[alias];
    return canonical !== "All Areas" && containsToken(key, alias);
  });
  if (aliasMatch) {
    const canonical = AREA_ALIASES[aliasMatch];
    if (NEIGHBORHOOD_COORDINATES[canonical]) {
      return NEIGHBORHOOD_COORDINATES[canonical];
    }
  }

  const coordMatch = COORDS_LOOKUP_KEYS.find((area) => containsToken(key, area.toLowerCase()));
  return coordMatch ? NEIGHBORHOOD_COORDINATES[coordMatch] : BENGALURU_CENTER;
}
