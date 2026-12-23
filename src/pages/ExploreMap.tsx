import { useLanguage } from "@/lib/i18n-context";
import { PageSkeleton } from "@/components/LoadingSkeleton";
import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleMarker, GeoJSON, MapContainer, Polyline, Popup, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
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
import { profiles } from "@/lib/neighbourhoods";
import { formatInr } from "@/lib/prices";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const HOUSING_TYPES = ["1RK Rent", "1BHK Rent", "2BHK Rent", "3BHK Rent", "4BHK Rent", "PG Accommodation"];

// Keep a few labels apart in the city view. Other markers show prices on hover or tap.
const labelDirections = new Map<string, "top" | "bottom" | "left" | "right">([
  ["Hebbal", "top"], ["Halasuru", "left"], ["Indiranagar", "bottom"],
  ["Banashankari", "bottom"], ["Marathahalli", "right"], ["Whitefield", "top"],
]);

const STATUS_STYLE: Record<AffordabilityStatus, { label: string; color: string; badge: string }> = {
  fits: {
    label: "Within budget",
    color: "#10b981",
    badge: "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400",
  },
  stretch: {
    label: "Stretch (+15%)",
    color: "#f59e0b",
    badge: "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-400",
  },
  over: {
    label: "Over budget",
    color: "#ef4444",
    badge: "border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-400",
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

function FocusArea({ area }: { area: string }) {
  const map = useMap();
  useEffect(() => {
    if (area) map.setView(coordinatesForArea(area), 13, { animate: false });
    else {
      map.closePopup();
      map.setView(BENGALURU_CENTER, 11, { animate: false });
    }
  }, [area, map]);
  return null;
}

export default function ExploreMap() {
  const { t, label, lang } = useLanguage();
  const { items, sample, loading } = useCostData();
  const [params, setParams] = useSearchParams();
  const selected = params.get("area") ?? "";
  const config = params.get("housing") ?? "";
  const housing = useMemo(() => HOUSING_TYPES.find(type => type === config) ?? "1BHK Rent", [config]);
  const setHousing = (value: string) => setParams({ housing: value }, { replace: true });
  const focus = (area: string) => {
    setParams({ housing, area }, { replace: true });
    document.getElementById("rent-results")?.scrollTo(0, 0);
  };
  const [budget, setBudget] = useState(40000);
  const [includeEssentials, setIncludeEssentials] = useState(false);
  const [hideThinSamples, setHideThinSamples] = useState(false);

  const [showWards, setShowWards] = useState(true);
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

  const current = ranked.find(row => row.area === selected);
  const profile = Object.prototype.hasOwnProperty.call(profiles, selected) ? profiles[selected] : undefined;
  if (loading) return <PageSkeleton />;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">{t("neighborhoodFinder")}{sample && t("sampleSuffix")}</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-4xl font-[570] lg:text-5xl">{t("bengaluruRentMap")}</h1>
          <Link to="/" className="font-semibold text-primary">{t("browseNeighbourhoods")}</Link>
        </div>
        <p className="text-muted-foreground">
          {t("mapInstructions")}
        </p>
      </header>

      <section className="grid gap-4 rounded-xl border bg-card p-5 lg:grid-cols-[200px_1fr_auto] lg:items-end">
        <div className="space-y-2">
          <label htmlFor="explore-housing" className="text-sm text-muted-foreground">{t("housingType")}</label>
          <Select value={housing} onValueChange={setHousing}>
            <SelectTrigger id="explore-housing"><SelectValue /></SelectTrigger>
            <SelectContent>
              {HOUSING_TYPES.map((type) => (
                <SelectItem key={type} value={type}>{label(type)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="explore-budget" className="text-muted-foreground">
              {t(includeEssentials ? "maxMonthlyBudget" : "maxMonthlyRent")}
            </label>
            <span className="font-medium tabular-nums">{formatInr(budget)}</span>
          </div>
          <Slider
            id="explore-budget"
            aria-label={t("maxMonthlyBudget")}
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
            {label(includeEssentials ? "Including essentials" : "Rent only")}
          </Button>
          <Button
            type="button"
            variant={hideThinSamples ? "secondary" : "outline"}
            aria-pressed={hideThinSamples}
            size="sm"
            onClick={() => setHideThinSamples((prev) => !prev)}
          >
            {label(hideThinSamples ? "Hiding n < 5" : "Show all samples")}
          </Button>
          <Button
            type="button"
            variant={showMetro ? "secondary" : "outline"}
            aria-pressed={showMetro}
            size="sm"
            onClick={() => setShowMetro((prev) => !prev)}
          >
            {label(showMetro ? "Metro on" : "Show Metro")}
          </Button>
          <Button
            type="button"
            variant={showWards ? "secondary" : "outline"}
            aria-pressed={showWards}
            size="sm"
            onClick={() => setShowWards((prev) => !prev)}
          >
            {label(showWards ? "BBMP wards on" : "Show BBMP wards")}
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        {(["fits", "stretch", "over"] as const).map((status) => (
          <span key={status} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium ${STATUS_STYLE[status].badge}`}>
            <span className="size-2 rounded-full" style={{ backgroundColor: STATUS_STYLE[status].color }} />
            {label(STATUS_STYLE[status].label)}: {counts[status]}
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
        <div className="isolate overflow-hidden rounded-2xl border">
          <MapContainer
            center={BENGALURU_CENTER}
            zoom={11}
            scrollWheelZoom
            className="rent-map h-[420px] w-full lg:h-[560px]"
            aria-label={t("bengaluruRentMap")}
          >
            <FocusArea area={current?.area ?? ""} />
            {(!showWards || wardsError) && <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />}

            {showWards && wardsData && (
              <GeoJSON
                key="bbmp-wards"
                data={wardsData}
                style={{
                  color: "hsl(var(--border))",
                  weight: 1.3,
                  opacity: 1,
                  fillColor: "hsl(var(--muted))",
                  fillOpacity: 0.65,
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
                          <p className="font-semibold">{label(style.label)}</p>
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
                        <p className="text-neutral-600">{t("nammaMetroStation")}</p>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </>
            )}

            {ranked.map((row) => {
              const style = STATUS_STYLE[row.status];
              const direction = labelDirections.get(row.area);
              const active = current?.area === row.area;
              const center = coordinatesForArea(row.area);
              const nearest = showMetro && metroData ? nearestMetroStation(center, metroData.stations) : null;
              return (
                <CircleMarker
                  key={row.area}
                  center={center}
                  eventHandlers={{ click: () => focus(row.area) }}
                  radius={active ? 10 : row.thinSample ? 5 : 7}
                  pathOptions={{
                    color: style.color,
                    fillColor: style.color,
                    fillOpacity: 0.78,
                    weight: 2,
                  }}
                >
                  <Tooltip key={current?.area ?? "city"} permanent={active || (!current && !!direction)}
                    direction={active ? "top" : direction ?? "auto"} offset={active ? [0, -10] : [0, 0]}
                    interactive className={active ? "rent-tag selected-rent" : "rent-tag"}
                    eventHandlers={{ click: () => focus(row.area) }}>
                    <strong>{row.area}</strong><br />{formatInr(row.rentMedian)}{row.thinSample && "*"}
                  </Tooltip>
                  <Popup>
                    <div className="min-w-52 space-y-2 text-xs">
                      <div>
                        <p className="text-sm font-semibold">{row.area}</p>
                        <p className="text-neutral-600">{label(housing)} · {label(style.label)}</p>
                      </div>
                      <div className="space-y-1 border-t pt-2">
                        <p><span className="font-medium">{t(row.isMedian ? "medianRent" : "averageRent")}:</span> {formatInr(row.rentMedian)}/ {t("month")}</p>
                        {row.rentP25 != null && row.rentP75 != null && (
                          <p><span className="font-medium">IQR (p25–p75):</span> {formatInr(row.rentP25)}–{formatInr(row.rentP75)}</p>
                        )}
                        {includeEssentials && row.essentialsEstimate > 0 && (
                          <p><span className="font-medium">{t("totalEstimate")}</span> {formatInr(row.estimatedTotal)}/ {t("month")}</p>
                        )}
                        {row.sampleSize != null && (
                          <p>
                            <span className="font-medium">{t("sample")}</span> n={row.sampleSize}
                            {row.thinSample ? " · " + t("rentSample") : ""}
                          </p>
                        )}
                        {row.observedAt && <p><span className="font-medium">{t("asOf")}</span> {row.observedAt}</p>}
                        {nearest && (
                          <p><span className="font-medium">{t("nearestMetro")}</span> {nearest.station.name} (~{nearest.distanceKm} km)</p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 border-t pt-2 font-medium">
                        <Link className="underline" to={`/?area=${encodeURIComponent(row.area)}`}>{t("guide")}</Link>
                        <Link className="underline" to={`/area-battle?a=${encodeURIComponent(row.area)}`}>{t("navCompare")}</Link>
                        <Link className="underline" to={`/lifestyle?area=${encodeURIComponent(row.area)}&housing=${encodeURIComponent(housing)}`}>{t("navBudget")}</Link>
                        <Link className="underline" to={`/?area=${encodeURIComponent(row.area)}#contribute`}>{t("addPrice")}</Link>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
          <p className="border-t bg-card px-4 py-2 text-xs text-muted-foreground">
            {t("centres")}
            {showWards && " BBMP wards · DataMeet (CC BY-SA 2.5 India)."}
            {showMetro && " Dashed lines indicate under-construction/planned corridors (source snapshot: geohacker/namma-metro)."}
          </p>
        </div>

        <section id="rent-results" className="max-h-[560px] overflow-y-auto rounded-xl border bg-card">
          {current && (
            <section className="space-y-3 border-b bg-muted/40 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-2xl font-semibold">{current.area}</h2>
                <button className="text-sm text-primary" onClick={() => setHousing(housing)}>{t("clear")}</button>
              </div>
              {profile && <p className="text-sm text-muted-foreground">{lang === "en" ? profile.intro : lang === "kn" ? profile.kannada : label(profile.summary)}</p>}
              <p className="font-display text-2xl">{formatInr(current.rentMedian)} <span className="font-sans text-sm">/ {t("month")} · {label(housing)}</span></p>
              {profile?.places.map(([name, , price]) => (
                <p key={name} className="flex justify-between gap-2 text-sm"><span>{name}</span><span className="shrink-0">{formatInr(price)} {t("forTwo")}</span></p>
              ))}
              <div className="flex flex-wrap items-center gap-4 font-semibold">
                <Link className="rounded-lg bg-saffron px-4 py-2 text-stone-900" to={`/?area=${encodeURIComponent(current.area)}`}>{t("localGuide")}</Link>
                <Link className="text-primary" to={`/lifestyle?area=${encodeURIComponent(current.area)}&housing=${encodeURIComponent(housing)}`}>{t("navBudget")}</Link>
              </div>
            </section>
          )}
          {selected && !current && <p className="p-4 text-sm">{selected} · {label(housing)} · {t("noData")}</p>}
          <div className="sticky top-0 border-b bg-card px-4 py-3">
            <h2 className="font-medium">{t("rankedNeighborhoods")} ({ranked.length})</h2>
            <p className="text-xs text-muted-foreground">{t("sortedLowestToHighestMonthlyCost")}</p>
          </div>
          {ranked.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              {label(housing)} · {t("noAreas")}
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
                        <button className="text-left font-semibold hover:text-primary" onClick={() => focus(row.area)}>{row.area}</button>
                        <p className="text-xs text-muted-foreground">
                          {row.rentP25 != null && row.rentP75 != null
                            ? `IQR ${formatInr(row.rentP25)}–${formatInr(row.rentP75)}`
                            : t("singleEstimate")}
                          {row.sampleSize != null && ` · n=${row.sampleSize}`}
                        </p>
                        {nearest && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {t("metro")} · {nearest.station.name} (~{nearest.distanceKm} km)
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium tabular-nums">{formatInr(row.estimatedTotal)}</p>
                        <span className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-medium ${style.badge}`}>
                          {formatInr(Math.abs(row.headroom))} {t(row.headroom >= 0 ? "remaining" : "overBudget")}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <Link className="underline underline-offset-4 hover:text-foreground" to={`/?area=${encodeURIComponent(row.area)}`}>{t("guide")}</Link>
                      <Link className="underline underline-offset-4 hover:text-foreground" to={`/area-battle?a=${encodeURIComponent(row.area)}`}>{t("navCompare")}</Link>
                      <Link className="underline underline-offset-4 hover:text-foreground" to={`/lifestyle?area=${encodeURIComponent(row.area)}&housing=${encodeURIComponent(housing)}`}>{t("navBudget")}</Link>
                      <Link className="underline underline-offset-4 hover:text-foreground" to={`/?area=${encodeURIComponent(row.area)}#contribute`}>{t("addPrice")}</Link>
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
