import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { PageSkeleton } from "@/components/LoadingSkeleton";
import { Topbar } from "./Topbar";
import { Footer } from "./Footer";

export const DashboardLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Topbar />
      <main className="mx-auto w-[92%] max-w-[1260px] flex-1 py-6 lg:w-[90%] lg:py-10">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};
