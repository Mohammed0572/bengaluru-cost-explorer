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
      <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-6 lg:p-8">
        <Suspense fallback={<p role="status" className="py-12 text-center text-sm text-muted-foreground">{t("loadingPage")}</p>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};
