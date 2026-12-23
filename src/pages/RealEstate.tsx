import { useLanguage } from "@/lib/i18n-context";
import { useState, useEffect, useMemo } from "react";
import { MapPin, Map, List } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchAllProperties, fetchProperties, type PropertyFilters, type PropertyListing } from "@/lib/market-data";
import { estimatePropertyValue } from "@/lib/affordability";
import { formatInr } from "@/lib/prices";
import { ListingScene } from "@/components/ListingScene";
import { ListingSkeleton, MapSkeleton } from "@/components/LoadingSkeleton";
import { LazyNeighborhoodMap } from "@/components/LazyNeighborhoodMap";

type Property = PropertyListing;
const PAGE_SIZE = 9;

export default function RealEstate() {
  const { t, label } = useLanguage();
  const [properties, setProperties] = useState<Property[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [bhkFilter, setBhkFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [maxPriceFilter, setMaxPriceFilter] = useState("all");
  const [sortBy, setSortBy] = useState<NonNullable<PropertyFilters["sortBy"]>>("price_desc");
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");
  const [mapProperties, setMapProperties] = useState<Property[]>([]);
  const [loadedMapKey, setLoadedMapKey] = useState<string | null>(null);

  // Statistical estimator state
  const [estArea, setEstArea] = useState("Whitefield");
  const [estBhk, setEstBhk] = useState(2);
  const [estSqft, setEstSqft] = useState(1150);

  const filters = useMemo<PropertyFilters>(
    () => ({
      bhk: bhkFilter === "all" ? null : Number(bhkFilter),
      propertyType: typeFilter === "all" ? "" : typeFilter,
      maxPrice: maxPriceFilter === "all" ? null : Number(maxPriceFilter),
      sortBy,
    }),
    [bhkFilter, maxPriceFilter, sortBy, typeFilter],
  );
  const filterKey = JSON.stringify([submittedSearch, filters]);
  const mapLoading = view === "map" && loadedMapKey !== filterKey;

  useEffect(() => {
    let active = true;
    const loadProperties = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchProperties(submittedSearch, PAGE_SIZE, page, filters);
        const nextPage = data.length === PAGE_SIZE
          ? await fetchProperties(submittedSearch, PAGE_SIZE, page + 1, filters)
          : [];
        if (active) {
          setProperties(data);
          setHasNextPage(nextPage.length > 0);
        }
      } catch (err) {
        if (active) {
          console.error(err);
          setError("Failed to load real estate data");
          setHasNextPage(false);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProperties();
    return () => { active = false; };
  }, [filters, page, submittedSearch]);

  useEffect(() => {
    let active = true;
    fetchAllProperties("")
      .then((data) => { if (active) setAllProperties(data); })
      .catch(() => { /* estimator stays hidden if unavailable */ });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (view !== "map") return;
    let active = true;
    fetchAllProperties(submittedSearch, filters)
      .then((data) => { if (active) setMapProperties(data); })
      .catch((err) => { if (active) console.error("Failed to load map properties", err); })
      .finally(() => { if (active) setLoadedMapKey(filterKey); });
    return () => { active = false; };
  }, [filterKey, filters, submittedSearch, view]);

  const estimatorAreas = useMemo(
    () => [...new Set(allProperties.map((p) => p.location).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [allProperties],
  );
  const resolvedEstArea = estimatorAreas.includes(estArea) ? estArea : estimatorAreas[0] ?? estArea;
  const estimate = useMemo(
    () => estimatePropertyValue(allProperties, { location: resolvedEstArea, bhk: estBhk, sqft: estSqft }),
    [allProperties, estBhk, estSqft, resolvedEstArea],
  );

  const handleSearch = () => {
    setSubmittedSearch(search.trim());
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header>
        <h1 className="text-3xl font-medium tracking-tight">
          {t("bengaluruPropertyListings")}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t("housingInfo")}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          {t("sources")} <a className="underline underline-offset-4 hover:text-foreground" href="https://www.kaggle.com/datasets/rohan2662/99acres-bengaluru-dataset" target="_blank" rel="noreferrer">99acres Bengaluru (GPL-2.0)</a> · <a className="underline underline-offset-4 hover:text-foreground" href="https://www.kaggle.com/datasets/sydsxdiq/house-prices-bangalore2025" target="_blank" rel="noreferrer">Bangalore 2025 (CC BY-SA 4.0)</a>
        </p>
      </header>

      <div className="space-y-3 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex w-full items-center gap-2 sm:max-w-sm">
            <Input
              type="search"
              aria-label={t("searchByNeighborhood")}
              placeholder={t("searchByNeighborhood")}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                if (!event.target.value) {
                  setSubmittedSearch("");
                  setPage(1);
                }
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="min-w-0"
            />
            <Button onClick={handleSearch}>{t("search")}</Button>
          </div>
          <div className="flex gap-2" role="group" aria-label={t("navRealEstate")}>
            <Button variant={view === "list" ? "secondary" : "outline"} aria-pressed={view === "list"} onClick={() => setView("list")}>
              <List className="h-4 w-4" /> {t("list")}
            </Button>
            <Button variant={view === "map" ? "secondary" : "outline"} aria-pressed={view === "map"} onClick={() => setView("map")}>
              <Map className="h-4 w-4" /> {t("map")}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Select value={bhkFilter} onValueChange={(v) => { setBhkFilter(v); setPage(1); }}>
            <SelectTrigger aria-label="BHK"><SelectValue placeholder="BHK" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allBHKs")}</SelectItem>
              <SelectItem value="1">1 BHK</SelectItem>
              <SelectItem value="2">2 BHK</SelectItem>
              <SelectItem value="3">3 BHK</SelectItem>
              <SelectItem value="4">4+ BHK</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
            <SelectTrigger aria-label={t("type")}><SelectValue placeholder={t("type")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allTypes")}</SelectItem>
              <SelectItem value="Apartment">{t("apartment")}</SelectItem>
              <SelectItem value="Villa">{t("villa")}</SelectItem>
              <SelectItem value="Independent House">{t("independentHouse")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={maxPriceFilter} onValueChange={(v) => { setMaxPriceFilter(v); setPage(1); }}>
            <SelectTrigger aria-label={t("maxPrice")}><SelectValue placeholder={t("maxPrice")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("anyPrice")}</SelectItem>
              <SelectItem value="10000000">{t("upTo")} ₹1 {t("crore")}</SelectItem>
              <SelectItem value="20000000">{t("upTo")} ₹2 {t("crore")}</SelectItem>
              <SelectItem value="35000000">{t("upTo")} ₹3.5 {t("crore")}</SelectItem>
              <SelectItem value="50000000">{t("upTo")} ₹5 {t("crore")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => { setSortBy(v as NonNullable<PropertyFilters["sortBy"]>); setPage(1); }}>
            <SelectTrigger aria-label={t("sort")}><SelectValue placeholder={t("sort")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="price_desc">{t("highFirst")}</SelectItem>
              <SelectItem value="price_asc">{t("lowFirst")}</SelectItem>
              <SelectItem value="psf_asc">₹ / {t("sqFt")} ↑</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading || mapLoading ? (
        view === "map" ? <MapSkeleton /> : <ListingSkeleton kind="properties" count={PAGE_SIZE} />
      ) : error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {label(error)}
        </div>
      ) : (
        view === "map" ? (
          <LazyNeighborhoodMap listings={mapProperties.map((prop) => ({
            title: `${prop.bhk} BHK ${label(prop.property_type)}`,
            location: prop.location,
            description: `${prop.area.toLocaleString("en-IN")} ${t("sqFt")} · ${prop.bath > 0 ? `${prop.bath} ${t("baths")}` : "—"}`,
            detail: `${formatInr(prop.price)}${prop.area > 0 ? ` (${formatInr(prop.price / prop.area)}/${t("sqFt")})` : ""}`,
            latitude: prop.latitude,
            longitude: prop.longitude,
          }))} />
        ) : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
          {properties.map((prop, i) => (
            <article key={i} className="min-w-0 overflow-hidden rounded-2xl border bg-card">
              <ListingScene kind="property" location={prop.location} type={prop.property_type} bhk={prop.bhk} area={prop.area} />
              <div className="p-5">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-tight tabular-nums">{formatInr(prop.price)}</h3>
                    {prop.area > 0 && (
                      <p className="text-xs text-muted-foreground tabular-nums">{formatInr(prop.price / prop.area)} / {t("sqFt")}</p>
                    )}
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <MapPin className="size-4" /> {prop.location || "Unknown Area"}
                    </div>
                  </div>
                  <div className="rounded border border-border bg-muted px-2 py-1 text-xs font-medium">
                    {label(prop.property_type || "Property")}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t pt-4 text-center text-sm [overflow-wrap:anywhere]">
                  <div className="flex flex-col items-center justify-center">
                    <span className="font-medium tabular-nums">{prop.bhk}</span>
                    <span className="text-xs text-muted-foreground">BHK</span>
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <span className="font-medium tabular-nums">{prop.bath > 0 ? prop.bath : "—"}</span>
                    <span className="text-xs text-muted-foreground">{t("baths")}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <span className="flex items-center gap-1 font-medium tabular-nums">{prop.area.toLocaleString("en-IN")}</span>
                    <span className="text-xs text-muted-foreground">{t("sqFt")}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {properties.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              {t("noProperties")}
            </div>
          )}
        </div>
      )}

      {view === "list" && !loading && !error && (properties.length > 0 || page > 1) && (
        <div className="flex justify-center items-center gap-2 sm:gap-4 mt-8">
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            {t("previous")}
          </Button>
          <span className="text-sm font-medium">{t("page")} {page}</span>
          <Button
            variant="outline"
            onClick={() => setPage((p) => p + 1)}
            disabled={!hasNextPage}
          >
            {t("next")}
          </Button>
        </div>
      )}

      {allProperties.length > 0 && (
        <section className="space-y-4 rounded-xl border bg-card p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-medium">{t("quickPriceEstimator")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("estimateInfo")}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Select value={resolvedEstArea} onValueChange={setEstArea}>
              <SelectTrigger aria-label={t("neighborhood")}><SelectValue /></SelectTrigger>
              <SelectContent>
                {estimatorAreas.map((area) => <SelectItem key={area} value={area}>{area}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={String(estBhk)} onValueChange={(v) => setEstBhk(Number(v))}>
              <SelectTrigger aria-label="BHK"><SelectValue /></SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4].map((b) => <SelectItem key={b} value={String(b)}>{b} BHK</SelectItem>)}
              </SelectContent>
            </Select>
            <Input
              type="number"
              min={200}
              max={10000}
              step={50}
              aria-label={t("floorArea")}
              value={estSqft}
              onChange={(e) => setEstSqft(Number(e.target.value) || 0)}
              placeholder={t("floorArea")}
            />
          </div>
          {estimate ? (
            <div className="grid gap-4 border-t pt-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">{t("estimatedAskingPrice")}</p>
                <p className="mt-1 text-2xl font-medium text-primary tabular-nums">{formatInr(estimate.estimatedPrice)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("typicalRange")}</p>
                <p className="mt-1 text-sm font-medium tabular-nums">
                  {formatInr(estimate.estimatedLow)} – {formatInr(estimate.estimatedHigh)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">{formatInr(estimate.pricePerSqftMedian)} / {t("sqFt")} · {t("median")}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("basis")}</p>
                <p className="mt-1 text-sm font-medium">
                  {estimate.scope === "area_bhk"
                    ? `${resolvedEstArea} · ${estBhk} BHK`
                    : estimate.scope === "area"
                      ? `${resolvedEstArea} (${t("allBHKs")})`
                      : `${t("citywide")} · ${estBhk} BHK`}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">n={estimate.sampleSize} {t("comparableListings")}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t("validArea")}</p>
          )}
        </section>
      )}
    </div>
  );
}
