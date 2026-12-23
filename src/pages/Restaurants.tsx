import { useLanguage } from "@/lib/i18n-context";
import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Star, MapPin, Map, List } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchAllRestaurants, fetchRestaurants, type RestaurantFilters, type RestaurantListing } from "@/lib/market-data";
import { formatInr } from "@/lib/prices";
import { ListingScene } from "@/components/ListingScene";
import { ListingSkeleton, MapSkeleton } from "@/components/LoadingSkeleton";
import { LazyNeighborhoodMap } from "@/components/LazyNeighborhoodMap";

type Restaurant = RestaurantListing;
const PAGE_SIZE = 6;

export default function Restaurants() {
  const { t, label, lang } = useLanguage();
  const listingTerms = (text: string) => (text ?? "").split(/,\s*/).map(label).join(", ");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("area") ?? "");
  const [committedSearch, setCommittedSearch] = useState(search);
  const [cuisine, setCuisine] = useState("");
  const [committedCuisine, setCommittedCuisine] = useState("");
  const [minRating, setMinRating] = useState("all");
  const [maxCost, setMaxCost] = useState("all");
  const [sortBy, setSortBy] = useState<NonNullable<RestaurantFilters["sortBy"]>>("rating_desc");
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");
  const [mapRestaurants, setMapRestaurants] = useState<Restaurant[]>([]);
  const [loadedMapKey, setLoadedMapKey] = useState<string | null>(null);

  const filters = useMemo<RestaurantFilters>(
    () => ({
      cuisine: committedCuisine,
      minRating: minRating === "all" ? null : Number(minRating),
      maxCost: maxCost === "all" ? null : Number(maxCost),
      sortBy,
    }),
    [committedCuisine, maxCost, minRating, sortBy],
  );
  const filterKey = JSON.stringify([committedSearch, filters]);
  const mapLoading = view === "map" && loadedMapKey !== filterKey;

  useEffect(() => {
    let active = true;

    const loadRestaurants = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchRestaurants(committedSearch, PAGE_SIZE, page, filters);
        const nextPage = data.length === PAGE_SIZE
          ? await fetchRestaurants(committedSearch, PAGE_SIZE, page + 1, filters)
          : [];

        if (active) {
          setRestaurants(data);
          setHasNextPage(nextPage.length > 0);
        }
      } catch (err) {
        if (active) {
          console.error(err);
          setError("Failed to load restaurants");
          setHasNextPage(false);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRestaurants();
    return () => { active = false; };
  }, [committedSearch, filters, page]);

  useEffect(() => {
    if (view !== "map") return;
    let active = true;
    fetchAllRestaurants(committedSearch, filters)
      .then((data) => { if (active) setMapRestaurants(data); })
      .catch((err) => { if (active) console.error("Failed to load map restaurants", err); })
      .finally(() => { if (active) setLoadedMapKey(filterKey); });
    return () => { active = false; };
  }, [committedSearch, filterKey, filters, view]);

  const handleSearch = () => {
    setCommittedSearch(search.trim());
    setCommittedCuisine(cuisine.trim());
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header>
        <h1 className="text-3xl font-medium tracking-tight">
          {t("bengaluruRestaurants")}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t("diningInfo")}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          {t("source")} <a className="underline underline-offset-4 hover:text-foreground" href="https://www.kaggle.com/datasets/absin7/zomato-bangalore-dataset" target="_blank" rel="noreferrer">Zomato Bangalore Dataset by absin7 (CC0)</a>
        </p>
      </header>

      <div className="space-y-3 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex w-full flex-wrap items-center gap-2 sm:max-w-xl sm:flex-nowrap">
            <Input
              type="search"
              aria-label={t("searchByNeighborhood")}
              placeholder={t("areaHint")}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                if (!event.target.value) {
                  setCommittedSearch("");
                  setPage(1);
                }
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="min-w-0"
            />
            <Input
              type="search"
              aria-label={t("filterByCuisine")}
              placeholder={t("cuisineHint")}
              value={cuisine}
              onChange={(event) => {
                setCuisine(event.target.value);
                if (!event.target.value) {
                  setCommittedCuisine("");
                  setPage(1);
                }
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="min-w-0"
            />
            <Button onClick={handleSearch}>{t("search")}</Button>
          </div>
          <div className="flex gap-2" role="group" aria-label={t("navRestaurants")}>
            <Button variant={view === "list" ? "secondary" : "outline"} aria-pressed={view === "list"} onClick={() => setView("list")}>
              <List className="h-4 w-4" /> {t("list")}
            </Button>
            <Button variant={view === "map" ? "secondary" : "outline"} aria-pressed={view === "map"} onClick={() => setView("map")}>
              <Map className="h-4 w-4" /> {t("map")}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select value={minRating} onValueChange={(v) => { setMinRating(v); setPage(1); }}>
            <SelectTrigger aria-label={t("minimumRating")}><SelectValue placeholder={t("minimumRating")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("anyRating")}</SelectItem>
              <SelectItem value="3.5">3.5+ ★</SelectItem>
              <SelectItem value="4.0">4.0+ ★</SelectItem>
              <SelectItem value="4.5">4.5+ ★</SelectItem>
            </SelectContent>
          </Select>

          <Select value={maxCost} onValueChange={(v) => { setMaxCost(v); setPage(1); }}>
            <SelectTrigger aria-label={t("maxCostForTwo")}><SelectValue placeholder={t("meal")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("anyBudget")}</SelectItem>
              <SelectItem value="300">{t("forTwo")} · {t("upTo")} ₹300</SelectItem>
              <SelectItem value="600">{t("forTwo")} · {t("upTo")} ₹600</SelectItem>
              <SelectItem value="1000">{t("forTwo")} · {t("upTo")} ₹1,000</SelectItem>
              <SelectItem value="2000">{t("forTwo")} · {t("upTo")} ₹2,000</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => { setSortBy(v as NonNullable<RestaurantFilters["sortBy"]>); setPage(1); }}>
            <SelectTrigger aria-label={t("sort")}><SelectValue placeholder={t("sort")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="rating_desc">{t("highestRated")}</SelectItem>
              <SelectItem value="votes_desc">{t("mostVoted")}</SelectItem>
              <SelectItem value="cost_asc">{t("lowFirst")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading || mapLoading ? (
        view === "map" ? <MapSkeleton /> : <ListingSkeleton kind="restaurants" count={PAGE_SIZE} />
      ) : error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {label(error)}
        </div>
      ) : (
        view === "map" ? (
          <LazyNeighborhoodMap listings={mapRestaurants.map((rest) => ({
            title: rest.name,
            location: rest.location,
            description: listingTerms(rest.cuisines),
            detail: rest.cost_for_two ? `${formatInr(rest.cost_for_two)} ${t("forTwo")}` : t("priceUnavailable"),
            latitude: rest.latitude,
            longitude: rest.longitude,
          }))} />
        ) : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
          {restaurants.map((rest, i) => (
            <article key={i} className="min-w-0 overflow-hidden rounded-2xl border bg-card">
              <ListingScene kind="restaurant" name={rest.name} location={rest.location} cuisine={rest.cuisines} type={rest.rest_type} />
              <div className="p-5">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <h3 className="line-clamp-1 font-display text-lg font-semibold tracking-tight">{rest.name}</h3>
                  <div className="flex items-center gap-1 shrink-0 text-sm font-medium text-muted-foreground">
                    <span>{rest.rating ?? "N/A"}</span>
                    <Star aria-label={t("rating")} className="size-4 fill-saffron text-saffron" />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-1 mb-1">{listingTerms(rest.cuisines)}</p>
                <p className="text-xs text-muted-foreground mb-4">
                  {[listingTerms(rest.rest_type), rest.votes > 0 ? `${rest.votes.toLocaleString("en-IN")} ${t("votes")}` : null].filter(Boolean).join(" · ")}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm">
                  <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="line-clamp-1">{rest.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {rest.cost_for_two ? (
                      <span><span className="font-medium tabular-nums text-foreground">{formatInr(rest.cost_for_two)}</span> {t("forTwo")}</span>
                    ) : t("priceUnavailable")}
                  </div>
                </div>
              </div>
            </article>
          ))}
          {restaurants.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              {t("noRestaurants")}
            </div>
          )}
        </div>
      )}

      {view === "list" && !loading && !error && (restaurants.length > 0 || page > 1) && (
        <div className="space-y-3">
          <p role="status" className="text-center text-sm text-muted-foreground">
            {restaurants.length > 0
              ? `${lang === "en" ? "Showing " : ""}${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + restaurants.length} ${lang === "en" ? "restaurants" : t("navRestaurants")}`
              : t("noRestaurantsOnThisPage")}
            {!hasNextPage && " · " + t("endOfResults")}
          </p>
          <nav aria-label={t("page")} className="flex flex-wrap justify-center items-center gap-2 sm:gap-4">
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              {t("previous")}
            </Button>
            <span aria-current="page" className="text-sm font-medium">{t("page")} {page}</span>
            <Button
              variant="outline"
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasNextPage}
            >
              {t("next")}
            </Button>
          </nav>
        </div>
      )}
    </div>
  );
}
