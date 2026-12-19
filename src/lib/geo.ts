export type MetroLineKey = "purple" | "green" | "yellow" | "pink" | "blue";

export interface MetroStation {
  name: string;
  lat: number;
  lng: number;
  line: MetroLineKey | null;
}

export interface MetroLine {
  name: string;
  line: MetroLineKey;
  positions: [number, number][];
}

export interface NearestMetroResult {
  station: MetroStation;
  distanceKm: number;
}

export const METRO_LINE_STYLES: Record<MetroLineKey, { label: string; color: string; dashed?: boolean }> = {
  purple: { label: "Purple Line", color: "#9333ea" },
  green: { label: "Green Line", color: "#16a34a" },
  yellow: { label: "Yellow Line", color: "#eab308" },
  pink: { label: "Pink Line (under construction/planned)", color: "#ec4899", dashed: true },
  blue: { label: "Blue Line (under construction/planned)", color: "#2563eb", dashed: true },
};

export function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function nearestMetroStation(
  point: [number, number],
  stations: MetroStation[],
): NearestMetroResult | null {
  if (stations.length === 0) return null;
  let best: MetroStation = stations[0];
  let bestDist = haversineKm(point, [best.lat, best.lng]);
  for (let i = 1; i < stations.length; i += 1) {
    const candidate = stations[i];
    const dist = haversineKm(point, [candidate.lat, candidate.lng]);
    if (dist < bestDist) {
      best = candidate;
      bestDist = dist;
    }
  }
  return {
    station: best,
    distanceKm: Math.round(bestDist * 10) / 10,
  };
}
