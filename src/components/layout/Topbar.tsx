import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Languages, Menu, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage } from "@/lib/i18n-context";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";
import { Sidebar } from "./Sidebar";

export const Topbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { t, toggleLang, lang } = useLanguage();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  function switchTheme() {
    document.documentElement.classList.toggle("dark", !dark);
    setDark(!dark);
    try {
      localStorage.setItem("theme", dark ? "light" : "dark");
    } catch {
      // The toggle still works for this visit when storage is disabled.
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-16 w-[94%] max-w-[1260px] items-center justify-between gap-1 md:h-20 lg:w-[90%]">
        <div className="flex items-center gap-1">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8" aria-label={t("openNav")}>
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Sidebar className="w-full" onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <Link to="/" className="flex items-center gap-2 whitespace-nowrap font-semibold text-foreground">
            <span className="grid size-8 place-items-center rounded-xl bg-saffron font-display text-xl text-stone-900 sm:size-10 sm:text-2xl">₹</span>
            <span className="font-display text-base leading-tight tracking-tight sm:text-xl">
              {lang === "kn" ? "ಬೆಂಗಳೂರು" : "Bengaluru"}
              <span className="block font-sans text-xs font-medium tracking-wide text-muted-foreground">{lang === "kn" ? "ಜೀವನ ವೆಚ್ಚ" : "cost explorer"}</span>
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-3 lg:flex xl:gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.filter(item => ["/", "/explore", "/lifestyle", "/analytics"].includes(item.path)).map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap rounded-md px-2 py-2 text-[15px] font-semibold transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                <item.icon className="size-[18px]" />{t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleLang}
            aria-label={t("toggleLangAria")}
            className="shrink-0 gap-1.5 rounded-full px-2 text-xs font-medium sm:px-3 [&_svg]:hidden sm:[&_svg]:block"
          >
            <Languages className="size-3.5" />
            {t("toggleLangLabel")}
          </Button>
          <Button variant="outline" size="icon" className="size-9 rounded-full" aria-label={dark ? t("lightTheme") : t("darkTheme")} onClick={switchTheme}>
            {dark ? <Sun /> : <Moon />}
          </Button>
        </div>
      </div>
    </header>
  );
};
