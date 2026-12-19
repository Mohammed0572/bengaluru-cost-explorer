import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Building2, Languages, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage } from "@/lib/i18n-context";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";
import { Sidebar } from "./Sidebar";

export const Topbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { t, toggleLang } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden" aria-label={t("openNav")}>
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Sidebar className="w-full" onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <Link to="/" className="flex items-center gap-2 whitespace-nowrap font-semibold text-foreground">
            <span className="flex size-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
              <Building2 className="size-4" />
            </span>
            <span>{t("brand")}</span>
          </Link>
        </div>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-muted text-primary"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={toggleLang}
          aria-label={t("toggleLangAria")}
          className="shrink-0 gap-1.5 rounded-full border-primary/30 px-3 text-xs font-medium hover:border-primary/60 hover:text-primary"
        >
          <Languages className="size-3.5" />
          {t("toggleLangLabel")}
        </Button>
      </div>
    </header>
  );
};
