import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Footer } from "./Footer";

export const DashboardLayout = () => (
  <div className="min-h-screen bg-background text-foreground flex">
    <Sidebar className="hidden md:flex" />
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar />
      <div className="flex-1 flex flex-col">
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-6 lg:p-8">
          <Suspense fallback={<p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading page…</p>}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </div>
    </div>
  </div>
);
