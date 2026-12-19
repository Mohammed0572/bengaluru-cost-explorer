import { lazy, Suspense } from "react";
import type { MapListing } from "./NeighborhoodMap";

const NeighborhoodMap = lazy(() => import("./NeighborhoodMap"));

export function LazyNeighborhoodMap({ listings }: { listings: MapListing[] }) {
  return (
    <Suspense fallback={
      <div role="status" className="grid h-[420px] place-items-center text-sm text-muted-foreground sm:h-[520px]">
        Loading map…
      </div>
    }>
      <NeighborhoodMap listings={listings} />
    </Suspense>
  );
}
