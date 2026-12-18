import { useState, useEffect } from "react";
import { Loader2, Utensils, Star, MapPin, IndianRupee, Map, List } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { fetchAllRestaurants, fetchRestaurants, type RestaurantListing } from "@/lib/market-data";
import { NeighborhoodMap } from "@/components/NeighborhoodMap";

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
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-medium">
            <Utensils className="h-7 w-7 text-primary" /> Bengaluru restaurants
          </h1>
          <p className="text-muted-foreground mt-1">
            Browse a restaurant dataset snapshot. Ratings and prices may have changed; confirm details before visiting.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Source: <a className="underline underline-offset-4 hover:text-foreground" href="https://www.kaggle.com/datasets/absin7/zomato-bangalore-dataset" target="_blank" rel="noreferrer">Zomato Bangalore Dataset by absin7 (CC0)</a>
          </p>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Input 
            placeholder="Search neighborhood..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full md:w-[300px]"
          />
          <Button onClick={handleSearch} className="rounded-md">Search</Button>
        </div>
      </div>

      <div className="flex justify-end gap-2" aria-label="Restaurant view">
        <Button variant={view === "list" ? "default" : "outline"} aria-pressed={view === "list"} onClick={() => setView("list")}>
          <List className="mr-2 h-4 w-4" /> List
        </Button>
        <Button variant={view === "map" ? "default" : "outline"} aria-pressed={view === "map"} onClick={() => setView("map")}>
          <Map className="mr-2 h-4 w-4" /> Map
        </Button>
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
          <NeighborhoodMap listings={mapRestaurants.map((rest) => ({
            title: rest.name,
            location: rest.location,
            description: rest.cuisines,
            detail: `₹${rest.cost_for_two || "?"} for two`,
            latitude: rest.latitude,
            longitude: rest.longitude,
          }))} />
        ) : <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((rest, i) => (
            <div key={i} className="rounded-lg border bg-card p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="line-clamp-1 text-lg font-medium">{rest.name}</h3>
                <div className="flex items-center gap-1 rounded border border-emerald-500/30 px-2 py-1 text-xs font-medium text-emerald-300">
                  <span>{rest.rating ?? "N/A"}</span>
                  <Star className="w-3.5 h-3.5 fill-current" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-1 mb-4">{rest.cuisines}</p>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="line-clamp-1">{rest.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <IndianRupee className="h-4 w-4 text-muted-foreground" />
                  <span>₹{rest.cost_for_two || '?'} for two</span>
                </div>
              </div>
            </div>
          ))}
          {restaurants.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              No restaurants found in this area.
            </div>
          )}
        </div>
      )}
      
      {!loading && !error && (restaurants.length > 0 || page > 1) && (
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
