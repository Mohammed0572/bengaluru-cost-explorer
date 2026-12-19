import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { Link } from "react-router-dom";
import { CircleMarker, GeoJSON, MapContainer, Polyline, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2 } from "lucide-react";
import { useCostData } from "@/hooks/use-cost-data";
import { BENGALURU_CENTER, coordinatesForArea } from "@/lib/areas";
import { rankNeighborhoodsByBudget, type AffordabilityStatus } from "@/lib/affordability";
import {
  METRO_LINE_STYLES,
  nearestMetroStation,
  type MetroLine,
  type MetroLineKey,
  type MetroStation,
} from "@/lib/geo";
import { formatInr } from "@/lib/prices";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const HOUSING_TYPES = ["1RK Rent", "1BHK Rent", "2BHK Rent", "3BHK Rent", "4BHK Rent", "PG Accommodation"];

const STATUS_STYLE: Record<AffordabilityStatus, { label: string; color: string; badge: string }> = {
  fits: {
    label: "Within budget",
    color: "#10b981",
    badge: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  },
  stretch: {
    label: "Stretch (+15%)",
    color: "#f59e0b",
    badge: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  },
  over: {
    label: "Over budget",
    color: "#ef4444",
    badge: "border-red-500/40 bg-red-500/10 text-red-400",
  },
};

type MetroGeoJson = {
  features: Array<{
    properties: { name?: string; kind?: string; line?: MetroLineKey | null };
    geometry:
      | { type: "Point"; coordinates: [number, number] }
      | { type: "LineString"; coordinates: [number, number][] };
  }>;
};

export default function ExploreMap() {
  const { items, sample, loading } = useCostData();
  const [housing, setHousing] = useState("2BHK Rent");
  const [budget, setBudget] = useState(40000);
  const [includeEssentials, setIncludeEssentials] = useState(false);
  const [hideThinSamples, setHideThinSamples] = useState(false);

  const [showWards, setShowWards] = useState(false);
  const [wardsData, setWardsData] = useState<ComponentProps<typeof GeoJSON>["data"] | null>(null);
  const [wardsError, setWardsError] = useState("");

  const [showMetro, setShowMetro] = useState(true);
  const [metroData, setMetroData] = useState<{ lines: MetroLine[]; stations: MetroStation[] } | null>(null);
  const [metroError, setMetroError] = useState("");

  useEffect(() => {
    if (!showWards || wardsData) return;
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/bbmp-wards.geojson`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ComponentProps<typeof GeoJSON>["data"]>;
      })
      .then((json) => { if (active) setWardsData(json); })
      .catch(() => { if (active) setWardsError("Could not load BBMP ward boundaries."); });
    return () => { active = false; };
  }, [showWards, wardsData]);

  useEffect(() => {
    if (!showMetro || metroData) return;
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/namma-metro.geojson`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MetroGeoJson>;
      })
      .then((json) => {
        if (!active) return;
        const lines: MetroLine[] = [];
        const stations: MetroStation[] = [];
        for (const f of json.features) {
          if (f.geometry.type === "LineString") {
            const lineKey = (f.properties.line && f.properties.line in METRO_LINE_STYLES
              ? f.properties.line
              : "purple") as MetroLineKey;
            lines.push({
              name: f.properties.name ?? "Namma Metro",
              line: lineKey,
              positions: f.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
            });
          } else if (f.geometry.type === "Point") {
            const [lng, lat] = f.geometry.coordinates;
            stations.push({
              name: f.properties.name ?? "Metro station",
              lat,
              lng,
              line: f.properties.line ?? null,
            });
          }
        }
        setMetroData({ lines, stations });
      })
      .catch(() => { if (active) setMetroError("Could not load Namma Metro layer."); });
    return () => { active = false; };
  }, [showMetro, metroData]);

  const ranked = useMemo(
    () =>
      rankNeighborhoodsByBudget(items, {
        maxMonthlyBudget: budget,
        housing,
        minSampleSize: hideThinSamples ? 5 : 0,
        includeEssentials,
      }),
    [budget, hideThinSamples, housing, includeEssentials, items],
  );

  const counts = useMemo(() => {
    const out = { fits: 0, stretch: 0, over: 0 };
    ranked.forEach((row) => { out[row.status] += 1; });
    return out;
  }, [ranked]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading rent map</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">Neighborhood finder{sample && " · Sample prices"}</p>
        <h1 className="text-3xl font-medium tracking-tight">Where can I afford to live?</h1>
        <p className="max-w-2xl text-muted-foreground">
          Set a monthly {includeEssentials ? "total" : "rent"} budget and configuration, then toggle BBMP wards and Namma Metro corridors.
        </p>
      </header>

      <section className="grid gap-4 rounded-xl border bg-card p-5 lg:grid-cols-[200px_1fr_auto] lg:items-end">
        <div className="space-y-2">
          <label htmlFor="explore-housing" className="text-sm text-muted-foreground">Housing type</label>
          <Select value={housing} onValueChange={setHousing}>
            <SelectTrigger id="explore-housing"><SelectValue /></SelectTrigger>
            <SelectContent>
              {HOUSING_TYPES.map((type) => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="explore-budget" className="text-muted-foreground">
              Max monthly {includeEssentials ? "budget" : "rent"}
            </label>
            <span className="font-medium tabular-nums">{formatInr(budget)}</span>
          </div>
          <Slider
            id="explore-budget"
            aria-label="Max monthly budget"
            value={[budget]}
            min={5000}
            max={200000}
            step={2500}
            onValueChange={(value) => setBudget(value[0])}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={includeEssentials ? "secondary" : "outline"}
            aria-pressed={includeEssentials}
            size="sm"
            onClick={() => setIncludeEssentials((prev) => !prev)}
          >
            {includeEssentials ? "Including essentials" : "Rent only"}
          </Button>
          <Button
            type="button"
            variant={hideThinSamples ? "secondary" : "outline"}
            aria-pressed={hideThinSamples}
            size="sm"
            onClick={() => setHideThinSamples((prev) => !prev)}
          >
            {hideThinSamples ? "Hiding n < 5" : "Show all samples"}
          </Button>
          <Button
            type="button"
            variant={showMetro ? "secondary" : "outline"}
            aria-pressed={showMetro}
            size="sm"
            onClick={() => setShowMetro((prev) => !prev)}
          >
            {showMetro ? "Metro on" : "Show Metro"}
          </Button>
          <Button
            type="button"
            variant={showWards ? "secondary" : "outline"}
            aria-pressed={showWards}
            size="sm"
            onClick={() => setShowWards((prev) => !prev)}
          >
            {showWards ? "BBMP wards on" : "Show BBMP wards"}
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        {(["fits", "stretch", "over"] as const).map((status) => (
          <span key={status} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium ${STATUS_STYLE[status].badge}`}>
            <span className="size-2 rounded-full" style={{ backgroundColor: STATUS_STYLE[status].color }} />
            {STATUS_STYLE[status].label}: {counts[status]}
          </span>
        ))}
        {showMetro && (
          <div className="flex flex-wrap items-center gap-3 pl-1 text-muted-foreground">
            {(Object.entries(METRO_LINE_STYLES) as Array<[MetroLineKey, { label: string; color: string; dashed?: boolean }]>).map(([key, line]) => (
              <span key={key} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-0.5 w-4"
                  style={{
                    backgroundColor: line.color,
                    borderTop: line.dashed ? `2px dashed ${line.color}` : undefined,
                  }}
                />
                {key.charAt(0).toUpperCase() + key.slice(1)}{line.dashed ? "*" : ""}
              </span>
            ))}
          </div>
        )}
      </div>

      {(wardsError || metroError) && (
        <p className="text-xs text-destructive">{[wardsError, metroError].filter(Boolean).join(" · ")}</p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)]">
        <div className="overflow-hidden rounded-xl border">
          <MapContainer
            center={BENGALURU_CENTER}
            zoom={11}
            scrollWheelZoom
            className="h-[460px] w-full bg-muted lg:h-[560px]"
            aria-label="Bengaluru affordability map"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {showWards && wardsData && (
              <GeoJSON
                key="bbmp-wards"
                data={wardsData}
                style={{
                  color: "#64748b",
                  weight: 1,
                  opacity: 0.7,
                  fillColor: "#64748b",
                  fillOpacity: 0.05,
                }}
                onEachFeature={(feature, layer) => {
                  const props = feature.properties as { ward_no?: string; ward_name?: string } | undefined;
                  const label = [props?.ward_no && `Ward ${props.ward_no}`, props?.ward_name].filter(Boolean).join(" · ");
                  if (label) layer.bindTooltip(label, { sticky: true });
                }}
              />
            )}

            {showMetro && metroData && (
              <>
                {metroData.lines.map((line, index) => {
                  const style = METRO_LINE_STYLES[line.line];
                  return (
                    <Polyline
                      key={`${line.line}-${index}`}
                      positions={line.positions}
                      pathOptions={{
                        color: style.color,
                        weight: style.dashed ? 2 : 3,
                        opacity: style.dashed ? 0.65 : 0.85,
                        dashArray: style.dashed ? "5 6" : undefined,
                      }}
                    >
                      <Popup>
                        <div className="text-xs">
                          <p className="font-semibold">{style.label}</p>
                          <p>{line.name}</p>
                        </div>
                      </Popup>
                    </Polyline>
                  );
                })}
                {metroData.stations.map((station, index) => (
                  <CircleMarker
                    key={`${station.name}-${index}`}
                    center={[station.lat, station.lng]}
                    radius={3.5}
                    pathOptions={{
                      color: "#ffffff",
                      fillColor: station.line ? METRO_LINE_STYLES[station.line].color : "#334155",
                      fillOpacity: 0.95,
                      weight: 1.5,
                    }}
                  >
                    <Popup>
                      <div className="text-xs">
                        <p className="font-semibold">{station.name}</p>
                        <p className="text-neutral-600">Namma Metro station</p>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </>
            )}

            {ranked.map((row) => {
              const style = STATUS_STYLE[row.status];
              const center = coordinatesForArea(row.area);
              const nearest = showMetro && metroData ? nearestMetroStation(center, metroData.stations) : null;
              return (
                <CircleMarker
                  key={row.area}
                  center={center}
                  radius={row.thinSample ? 7 : 10}
                  pathOptions={{
                    color: style.color,
                    fillColor: style.color,
                    fillOpacity: 0.78,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div className="min-w-52 space-y-2 text-xs">
                      <div>
                        <p className="text-sm font-semibold">{row.area}</p>
                        <p className="text-neutral-600">{housing} · {style.label}</p>
                      </div>
                      <div className="space-y-1 border-t pt-2">
                        <p><span className="font-medium">{row.isMedian ? "Median rent" : "Avg rent"}:</span> {formatInr(row.rentMedian)}/mo</p>
                        {row.rentP25 != null && row.rentP75 != null && (
                          <p><span className="font-medium">IQR (p25–p75):</span> {formatInr(row.rentP25)}–{formatInr(row.rentP75)}</p>
                        )}
                        {includeEssentials && row.essentialsEstimate > 0 && (
                          <p><span className="font-medium">Est. total:</span> {formatInr(row.estimatedTotal)}/mo</p>
                        )}
                        {row.sampleSize != null && (
                          <p>
                            <span className="font-medium">Sample:</span> n={row.sampleSize}
                            {row.thinSample ? " (thin)" : ""}
                          </p>
                        )}
                        {row.observedAt && <p><span className="font-medium">As of:</span> {row.observedAt}</p>}
                        {nearest && (
                          <p><span className="font-medium">Nearest metro:</span> {nearest.station.name} (~{nearest.distanceKm} km)</p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 border-t pt-2 font-medium">
                        <Link className="underline" to={`/area-battle?a=${encodeURIComponent(row.area)}`}>Compare</Link>
                        <Link className="underline" to={`/lifestyle?area=${encodeURIComponent(row.area)}&housing=${encodeURIComponent(housing)}`}>Budget</Link>
                        <Link className="underline" to={`/?area=${encodeURIComponent(row.area)}#contribute`}>Add price</Link>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
          <p className="border-t bg-card px-4 py-2 text-xs text-muted-foreground">
            Neighborhood centers from latest snapshots. Thin-sample pins (n &lt; 5) are shown smaller.
            {showMetro && " *Dashed lines indicate under-construction/planned corridors (source snapshot: geohacker/namma-metro)."}
          </p>
        </div>

        <section className="max-h-[560px] overflow-y-auto rounded-xl border bg-card">
          <div className="sticky top-0 border-b bg-card px-4 py-3">
            <h2 className="font-medium">Ranked neighborhoods ({ranked.length})</h2>
            <p className="text-xs text-muted-foreground">Sorted lowest to highest monthly cost</p>
          </div>
          {ranked.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No neighborhoods have recorded {housing} prices matching this filter.
            </p>
          ) : (
            <ul className="divide-y">
              {ranked.map((row) => {
                const style = STATUS_STYLE[row.status];
                const nearest = showMetro && metroData
                  ? nearestMetroStation(coordinatesForArea(row.area), metroData.stations)
                  : null;
                return (
                  <li key={row.area} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{row.area}</p>
                        <p className="text-xs text-muted-foreground">
                          {row.rentP25 != null && row.rentP75 != null
                            ? `IQR ${formatInr(row.rentP25)}–${formatInr(row.rentP75)}`
                            : "Single estimate"}
                          {row.sampleSize != null && ` · n=${row.sampleSize}`}
                        </p>
                        {nearest && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Metro: {nearest.station.name} (~{nearest.distanceKm} km)
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium tabular-nums">{formatInr(row.estimatedTotal)}</p>
                        <span className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-medium ${style.badge}`}>
                          {row.headroom >= 0 ? `${formatInr(row.headroom)} left` : `${formatInr(-row.headroom)} over`}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      <Link className="underline underline-offset-4 hover:text-foreground" to={`/area-battle?a=${encodeURIComponent(row.area)}`}>Compare</Link>
                      <Link className="underline underline-offset-4 hover:text-foreground" to={`/lifestyle?area=${encodeURIComponent(row.area)}&housing=${encodeURIComponent(housing)}`}>Budget</Link>
                      <Link className="underline underline-offset-4 hover:text-foreground" to={`/?area=${encodeURIComponent(row.area)}#contribute`}>Add price</Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
