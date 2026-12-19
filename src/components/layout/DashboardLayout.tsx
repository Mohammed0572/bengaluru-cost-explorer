import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { useLanguage } from "@/lib/i18n-context";
import { Topbar } from "./Topbar";
import { Footer } from "./Footer";

export const DashboardLayout = () => {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Topbar />
      <main className="mx-auto w-[92%] max-w-[1260px] flex-1 py-6 lg:w-[90%] lg:py-10">
        <Suspense fallback={<p role="status" className="py-12 text-center text-sm text-muted-foreground">{t("loadingPage")}</p>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};
