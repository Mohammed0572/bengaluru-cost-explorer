import { useState, useEffect } from "react";
import { Loader2, Star, MapPin, Map, List } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { fetchAllRestaurants, fetchRestaurants, type RestaurantListing } from "@/lib/market-data";
import { formatInr } from "@/lib/prices";
import { LazyNeighborhoodMap } from "@/components/LazyNeighborhoodMap";

type Restaurant = RestaurantListing;
const PAGE_SIZE = 6;

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [committedSearch, setCommittedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");
  const [mapRestaurants, setMapRestaurants] = useState<Restaurant[]>([]);
  const [loadedMapSearch, setLoadedMapSearch] = useState<string | null>(null);
  const mapLoading = view === "map" && loadedMapSearch !== committedSearch;

  useEffect(() => {
    let active = true;

    const loadRestaurants = async () => {
      setLoading(true);
      setError("");
      try {
        // Keep the request size equal to the displayed page size so no rows
        // are discarded between pages. Probe the next page separately.
        const data = await fetchRestaurants(committedSearch, PAGE_SIZE, page);
        const nextPage = data.length === PAGE_SIZE
          ? await fetchRestaurants(committedSearch, PAGE_SIZE, page + 1)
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
  }, [committedSearch, page]);

  useEffect(() => {
    if (view !== "map") return;
    let active = true;
    fetchAllRestaurants(committedSearch)
      .then((data) => { if (active) setMapRestaurants(data); })
      .catch((err) => { if (active) console.error("Failed to load map restaurants", err); })
      .finally(() => { if (active) setLoadedMapSearch(committedSearch); });
    return () => { active = false; };
  }, [committedSearch, view]);

  const handleSearch = () => {
    setCommittedSearch(search.trim());
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header>
        <h1 className="text-3xl font-medium tracking-tight">
          Bengaluru restaurants
        </h1>
        <p className="text-muted-foreground mt-2">
          Compare cuisines and prices for two. Ratings and prices may have changed since these listings were collected.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Source: <a className="underline underline-offset-4 hover:text-foreground" href="https://www.kaggle.com/datasets/absin7/zomato-bangalore-dataset" target="_blank" rel="noreferrer">Zomato Bangalore Dataset by absin7 (CC0)</a>
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full items-center gap-2 sm:max-w-sm">
          <Input
            type="search" aria-label="Search by neighborhood" placeholder="Search by neighborhood"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              if (!event.target.value) {
                setCommittedSearch("");
                setPage(1);
              }
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="min-w-0"
          />
          <Button onClick={handleSearch}>Search</Button>
        </div>
        <div className="flex gap-2" role="group" aria-label="Restaurant view">
          <Button variant={view === "list" ? "secondary" : "outline"} aria-pressed={view === "list"} onClick={() => setView("list")}>
            <List className="h-4 w-4" /> List
          </Button>
          <Button variant={view === "map" ? "secondary" : "outline"} aria-pressed={view === "map"} onClick={() => setView("map")}>
            <Map className="h-4 w-4" /> Map
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : (
        view === "map" ? mapLoading ? (
          <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <LazyNeighborhoodMap listings={mapRestaurants.map((rest) => ({
            title: rest.name,
            location: rest.location,
            description: rest.cuisines,
            detail: rest.cost_for_two ? `${formatInr(rest.cost_for_two)} for two` : "Price unavailable",
            latitude: rest.latitude,
            longitude: rest.longitude,
          }))} />
        ) : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {restaurants.map((rest, i) => (
            <div key={i} className="min-w-0 rounded-xl border bg-card p-5">
              <div className="flex justify-between items-start gap-2 mb-2">
                <h3 className="line-clamp-1 text-lg font-medium">{rest.name}</h3>
                <div className="flex items-center gap-1 shrink-0 text-sm font-medium text-muted-foreground">
                  <span>{rest.rating ?? "N/A"}</span>
                  <Star aria-label="rating" className="size-4" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-1 mb-4">{rest.cuisines}</p>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="line-clamp-1">{rest.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  {rest.cost_for_two ? (
                    <span><span className="font-medium tabular-nums text-foreground">{formatInr(rest.cost_for_two)}</span> for two</span>
                  ) : "Price unavailable"}
                </div>
              </div>
            </div>
          ))}
          {restaurants.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              No restaurants found in this area
            </div>
          )}
        </div>
      )}

      {view === "list" && !loading && !error && (restaurants.length > 0 || page > 1) && (
        <div className="space-y-3">
          <p role="status" className="text-center text-sm text-muted-foreground">
            {restaurants.length > 0
              ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + restaurants.length} restaurants`
              : "No restaurants on this page"}
            {!hasNextPage && " · End of results"}
          </p>
          <nav aria-label="Restaurant pagination" className="flex justify-center items-center gap-4">
            <Button
              variant="outline"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <span aria-current="page" className="text-sm font-medium">Page {page}</span>
            <Button
              variant="outline"
              onClick={() => setPage(p => p + 1)}
              disabled={!hasNextPage}
            >
              Next
            </Button>
          </nav>
        </div>
      )}
    </div>
  );
}
