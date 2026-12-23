import { lazy, Suspense } from "react";
import type { MapListing } from "./NeighborhoodMap";
import { MapSkeleton } from "./LoadingSkeleton";

const NeighborhoodMap = lazy(() => import("./NeighborhoodMap"));

export function LazyNeighborhoodMap({ listings }: { listings: MapListing[] }) {
  return (
    <Suspense fallback={<MapSkeleton />}>
      <NeighborhoodMap listings={listings} />
    </Suspense>
  );
}
