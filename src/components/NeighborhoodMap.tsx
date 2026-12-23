import { useLanguage } from "@/lib/i18n-context";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { BENGALURU_CENTER, coordinatesForArea } from "@/lib/areas";

export interface MapListing {
  title: string;
  location: string;
  description: string;
  detail: string;
  latitude?: number | null;
  longitude?: number | null;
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
  const { t, lang } = useLanguage();
  const markers = useMemo(() => {
    const groups = new Map<string, { location: string; position: [number, number]; listings: MapListing[] }>();
    listings.forEach((listing) => {
      const hasCoordinates = Number.isFinite(listing.latitude) && Number.isFinite(listing.longitude);
      const position: [number, number] = hasCoordinates
        ? [listing.latitude!, listing.longitude!]
        : coordinatesForArea(listing.location);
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
        center={BENGALURU_CENTER}
        zoom={11}
        scrollWheelZoom
        className="h-[420px] w-full bg-muted sm:h-[520px]"
        aria-label={t("map")}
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
                <p className="font-semibold">{group.location} · {group.listings.length} {lang === "en" && group.listings.length === 1 ? "listing" : t("listings")}</p>
                <ul className="max-h-48 space-y-2 overflow-y-auto text-xs">
                  {group.listings.slice(0, 12).map((listing, index) => (
                    <li key={`${listing.title}-${index}`} className="border-t pt-1">
                      <p className="font-medium">{listing.title}</p>
                      <p>{listing.description} · {listing.detail}</p>
                    </li>
                  ))}
                </ul>
                {group.listings.length > 12 && <p className="text-xs">12 / {group.listings.length} · {t("mapAll")}</p>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <p className="border-t bg-card px-4 py-2 text-xs text-muted-foreground">
        {t("mapHint")}
      </p>
    </div>
  );
}
