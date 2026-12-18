import { useState, useEffect } from "react";
import { Loader2, Home, MapPin, Layers, Map, List } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { fetchAllProperties, fetchProperties, type PropertyListing } from "@/lib/market-data";
import { NeighborhoodMap } from "@/components/NeighborhoodMap";

type Property = PropertyListing;
const PAGE_SIZE = 9;

export default function RealEstate() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");
  const [mapProperties, setMapProperties] = useState<Property[]>([]);
  const [loadedMapSearch, setLoadedMapSearch] = useState<string | null>(null);
  const mapLoading = view === "map" && loadedMapSearch !== submittedSearch;

  useEffect(() => {
    let active = true;
    const loadProperties = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchProperties(submittedSearch, PAGE_SIZE, page);
        const nextPage = data.length === PAGE_SIZE
          ? await fetchProperties(submittedSearch, PAGE_SIZE, page + 1)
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
  }, [page, submittedSearch]);

  useEffect(() => {
    if (view !== "map") return;
    let active = true;
    fetchAllProperties(submittedSearch)
      .then((data) => { if (active) setMapProperties(data); })
      .catch((err) => { if (active) console.error("Failed to load map properties", err); })
      .finally(() => { if (active) setLoadedMapSearch(submittedSearch); });
    return () => { active = false; };
  }, [submittedSearch, view]);

  const handleSearch = () => {
    setSubmittedSearch(search.trim());
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-medium">
            <Home className="h-7 w-7 text-primary" /> Bengaluru property listings
          </h1>
          <p className="text-muted-foreground mt-1">
            Browse property dataset snapshots from 99acres and 2025 housing data. Prices and availability may have changed.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Sources: <a className="underline underline-offset-4 hover:text-foreground" href="https://www.kaggle.com/datasets/rohan2662/99acres-bengaluru-dataset" target="_blank" rel="noreferrer">99acres Bengaluru (GPL-2.0)</a> · <a className="underline underline-offset-4 hover:text-foreground" href="https://www.kaggle.com/datasets/sydsxdiq/house-prices-bangalore2025" target="_blank" rel="noreferrer">Bangalore 2025 (CC BY-SA 4.0)</a>
          </p>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Input 
            placeholder="Search location..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full md:w-[300px]"
          />
          <Button onClick={handleSearch} className="rounded-md">Search</Button>
        </div>
      </div>

      <div className="flex justify-end gap-2" aria-label="Property view">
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
          <NeighborhoodMap listings={mapProperties.map((prop) => ({
            title: `${prop.bhk} BHK ${prop.property_type}`,
            location: prop.location,
            description: `${prop.area.toLocaleString("en-IN")} sq.ft · ${prop.bath} baths`,
            detail: `₹${Number(prop.price).toLocaleString("en-IN")}`,
            latitude: prop.latitude,
            longitude: prop.longitude,
          }))} />
        ) : <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((prop, i) => (
            <div key={i} className="rounded-lg border bg-card p-5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-medium text-primary tabular-nums">₹{Number(prop.price).toLocaleString("en-IN")}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                    <MapPin className="w-3.5 h-3.5" /> {prop.location || 'Unknown Area'}
                  </div>
                </div>
                <div className="rounded border border-border bg-muted px-2 py-1 text-xs font-medium">
                  {prop.property_type || 'Property'}
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 border-t pt-4 text-sm">
                <div className="flex flex-col items-center justify-center p-2 bg-background rounded-lg">
                  <span className="font-medium tabular-nums">{prop.bhk}</span>
                  <span className="text-xs text-muted-foreground">BHK</span>
                </div>
                <div className="flex flex-col items-center justify-center p-2 bg-background rounded-lg">
                  <span className="font-medium tabular-nums">{prop.bath > 0 ? prop.bath : "—"}</span>
                  <span className="text-xs text-muted-foreground">Baths</span>
                </div>
                <div className="flex flex-col items-center justify-center p-2 bg-background rounded-lg">
                  <span className="flex items-center gap-1 font-medium tabular-nums"><Layers className="h-3 w-3"/> {prop.area}</span>
                  <span className="text-xs text-muted-foreground">Sq.Ft</span>
                </div>
              </div>
            </div>
          ))}
          {properties.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              No properties found in this location.
            </div>
          )}
        </div>
      )}

      {!loading && !error && (properties.length > 0 || page > 1) && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <Button 
            variant="outline" 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm font-medium">Page {page}</span>
          <Button 
            variant="outline" 
            onClick={() => setPage(p => p + 1)}
            disabled={!hasNextPage}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
