import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface MapListing {
  title: string;
  location: string;
  description: string;
  detail: string;
  latitude?: number | null;
  longitude?: number | null;
}

const BENGALURU: [number, number] = [12.9716, 77.5946];

const NEIGHBORHOOD_COORDINATES: Record<string, [number, number]> = {
  indiranagar: [12.9784, 77.6408],
  koramangala: [12.9352, 77.6245],
  whitefield: [12.9698, 77.7500],
  "hsr layout": [12.9116, 77.6389],
  malleswaram: [13.0031, 77.5643],
  jayanagar: [12.9250, 77.5938],
  "mg road": [12.9756, 77.6066],
  "jp nagar": [12.9077, 77.5857],
  "electronic city": [12.8399, 77.6770],
  brookfield: [12.9698, 77.7161],
};

function coordinatesFor(location: string): [number, number] {
  const normalized = location.trim().toLowerCase();
  const match = Object.keys(NEIGHBORHOOD_COORDINATES).find((area) => normalized.includes(area));
  return match ? NEIGHBORHOOD_COORDINATES[match] : BENGALURU;
}

const markerIcon = L.divIcon({
  className: "neighborhood-map-marker",
  html: '<span class="neighborhood-map-marker__dot"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function FitMapBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      map.fitBounds(L.latLngBounds(positions), { padding: [36, 36], maxZoom: 14 });
    }
  }, [map, positions]);
  return null;
}

export function NeighborhoodMap({ listings }: { listings: MapListing[] }) {
  const markers = useMemo(() => {
    const repeatedLocations = new Map<string, number>();
    return listings.map((listing) => {
      const hasCoordinates = Number.isFinite(listing.latitude) && Number.isFinite(listing.longitude);
      const base: [number, number] = hasCoordinates
        ? [listing.latitude!, listing.longitude!]
        : coordinatesFor(listing.location);
      const normalized = listing.location.trim().toLowerCase();
      const index = repeatedLocations.get(normalized) ?? 0;
      repeatedLocations.set(normalized, index + 1);
      const angle = index * 2.399;
      const radius = hasCoordinates ? 0 : 0.0007 * Math.ceil((index + 1) / 6);
      return {
        ...listing,
        position: [base[0] + Math.sin(angle) * radius, base[1] + Math.cos(angle) * radius] as [number, number],
      };
    });
  }, [listings]);

  return (
    <div className="overflow-hidden rounded-xl border">
      <MapContainer
        center={BENGALURU}
        zoom={11}
        scrollWheelZoom
        className="h-[420px] w-full bg-muted sm:h-[520px]"
        aria-label="Map of Bengaluru listings"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitMapBounds positions={markers.map((listing) => listing.position)} />
        {markers.map((listing, index) => (
          <Marker key={`${listing.title}-${listing.location}-${index}`} position={listing.position} icon={markerIcon}>
            <Popup>
              <div className="min-w-40 space-y-1">
                <p className="font-semibold">{listing.title}</p>
                <p>{listing.description}</p>
                <p>{listing.location} · {listing.detail}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <p className="border-t bg-card px-4 py-2 text-xs text-muted-foreground">
        Pins mark approximate neighborhood locations. Select a pin for listing details.
      </p>
    </div>
  );
}
