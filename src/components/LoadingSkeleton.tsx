import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/lib/i18n-context";
import { cn } from "@/lib/utils";

function Block({ className }: { className: string }) {
  return <div className={cn("rounded-md bg-foreground/10", className)} />;
}

function Loading({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">{children}</div>
    </div>
  );
}

function Rows({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className="flex items-center gap-3 border-b py-4">
      <Block className="size-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <Block className="h-4 w-3/5" />
        <Block className="h-3 w-4/5" />
      </div>
      <Block className="h-5 w-14" />
    </div>
  ));
}

function Cards({ count, finder = false }: { count: number; finder?: boolean }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border bg-card">
          <Block className={cn("rounded-none", finder ? "aspect-[600/330]" : "aspect-[600/270]")} />
          <div className="space-y-3 p-5">
            <div className="flex justify-between">
              <Block className="h-6 w-1/2" />
              <Block className="h-5 w-12" />
            </div>
            <Block className="h-4 w-4/5" />
            <Block className="h-3 w-2/3" />
            {finder && <Block className="h-4 w-1/2" />}
            <div className="flex justify-between border-t pt-4">
              <Block className="h-9 w-1/4" />
              <Block className="h-9 w-1/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-4 rounded-xl border bg-card p-5">
      <Block className="h-6 w-2/5" />
      {children}
    </div>
  );
}

function MapPlaceholder() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Block className="h-[420px] rounded-none sm:h-[520px]" />
      <Block className="mx-4 my-2 h-4 w-2/3" />
    </div>
  );
}

export function MapSkeleton() {
  const { t } = useLanguage();
  return <Loading label={t("loadingMap")}><MapPlaceholder /></Loading>;
}

export function DiningSkeleton() {
  const { t } = useLanguage();
  return <Loading label={t("loadingRestaurants")}><Rows count={2} /></Loading>;
}

export function ListingSkeleton({ kind, count }: { kind: "restaurants" | "properties"; count: number }) {
  const { t } = useLanguage();
  return (
    <Loading label={t(kind === "restaurants" ? "loadingRestaurants" : "loadingProperties")}>
      <Cards count={count} />
    </Loading>
  );
}

function PageShape({ path, guide }: { path: string; guide: boolean }) {
  if (path === "/" && guide) {
    return (
      <>
        <div className="grid items-center gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            <Block className="h-4 w-1/3" />
            <Block className="h-12 w-1/2" />
            <Block className="h-14 w-4/5" />
            <Block className="h-5 w-full" />
            <Block className="h-5 w-3/4" />
          </div>
          <Block className="aspect-[600/330] rounded-2xl" />
        </div>
        <div className="grid gap-7 border-t pt-8 lg:grid-cols-2">
          <div><Block className="h-7 w-2/3" /><Rows count={2} /></div>
          <Panel><Block className="h-12 w-1/2" /><Rows count={1} /><Block className="h-12" /></Panel>
        </div>
      </>
    );
  }

  if (path === "/") {
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="w-full space-y-3 md:w-2/3">
            <Block className="h-5 w-48" />
            <Block className="h-12 w-11/12" />
          </div>
          <Block className="h-12 w-52" />
        </div>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map(i => <Block key={i} className="h-10 w-28 rounded-full" />)}
          <Block className="h-10 w-full rounded-full sm:ml-auto sm:w-60" />
        </div>
        <Cards count={6} finder />
      </>
    );
  }

  const listings = path === "/restaurants" || path === "/real-estate";
  return (
    <>
      <div className="space-y-3">
        <Block className="h-9 w-3/4 max-w-md" />
        <Block className="h-4 w-11/12 max-w-3xl" />
        <Block className="h-3 w-1/3" />
      </div>
      {listings ? (
        <>
          <Block className="h-72 rounded-xl sm:h-44 lg:h-32" />
          <Cards count={path === "/restaurants" ? 6 : 9} />
        </>
      ) : path === "/explore" ? (
        <>
          <Block className="h-32 rounded-xl" />
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]"><MapPlaceholder /><Panel><Rows count={6} /></Panel></div>
        </>
      ) : ["/analytics", "/area-battle", "/lifestyle"].includes(path) ? (
        <>
          {path !== "/analytics" && <Block className="h-24 rounded-xl" />}
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel><Rows count={5} /></Panel>
            <Panel>{path === "/area-battle" ? <Rows count={5} /> : <Block className="h-72" />}</Panel>
          </div>
        </>
      ) : (
        <div className="max-w-3xl space-y-4">
          <Block className="h-5 w-full" /><Block className="h-5 w-11/12" /><Block className="h-5 w-2/3" />
        </div>
      )}
    </>
  );
}

// Use the same layout while the route chunk loads and while its query is pending.
export function PageSkeleton() {
  const { pathname, search } = useLocation();
  const { t } = useLanguage();
  return (
    <Loading label={t("loadingPage")}>
      <PageShape path={pathname.replace(/\/$/, "") || "/"} guide={!!new URLSearchParams(search).get("area")} />
    </Loading>
  );
}
