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

const markerIcon = (count: number) => L.divIcon({
  className: "neighborhood-map-marker",
  html: `<span class="neighborhood-map-marker__dot">${count > 1 ? count : ""}</span>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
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

export default function NeighborhoodMap({ listings }: { listings: MapListing[] }) {
  const markers = useMemo(() => {
    const groups = new Map<string, { location: string; position: [number, number]; listings: MapListing[] }>();
    listings.forEach((listing) => {
      const hasCoordinates = Number.isFinite(listing.latitude) && Number.isFinite(listing.longitude);
      const position: [number, number] = hasCoordinates
        ? [listing.latitude!, listing.longitude!]
        : coordinatesFor(listing.location);
      const key = hasCoordinates
        ? `coordinates:${position[0].toFixed(4)}:${position[1].toFixed(4)}`
        : `neighborhood:${listing.location.trim().toLowerCase()}`;
      const group = groups.get(key) ?? { location: listing.location, position, listings: [] };
      group.listings.push(listing);
      groups.set(key, group);
    });
    return [...groups.entries()].map(([key, group]) => ({ key, ...group }));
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
        <FitMapBounds positions={markers.map((group) => group.position)} />
        {markers.map((group) => (
          <Marker key={group.key} position={group.position} icon={markerIcon(group.listings.length)}>
            <Popup>
              <div className="min-w-48 space-y-2">
                <p className="font-semibold">{group.location} · {group.listings.length} {group.listings.length === 1 ? "listing" : "listings"}</p>
                <ul className="max-h-48 space-y-2 overflow-y-auto text-xs">
                  {group.listings.slice(0, 12).map((listing, index) => (
                    <li key={`${listing.title}-${index}`} className="border-t pt-1">
                      <p className="font-medium">{listing.title}</p>
                      <p>{listing.description} · {listing.detail}</p>
                    </li>
                  ))}
                </ul>
                {group.listings.length > 12 && <p className="text-xs">Showing 12 of {group.listings.length}; use List view for all.</p>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <p className="border-t bg-card px-4 py-2 text-xs text-muted-foreground">
        Pins mark neighborhoods or stored coordinates. Select a pin to browse its listings.
      </p>
    </div>
  );
}
