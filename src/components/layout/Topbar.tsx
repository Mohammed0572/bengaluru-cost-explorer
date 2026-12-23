import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Languages, Menu, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { isLanguage, languageNames, useLanguage } from "@/lib/i18n-context";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";
import { Sidebar } from "./Sidebar";

export const Topbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { t, setLang, lang } = useLanguage();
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
              <SheetTitle className="sr-only">{t("navigation")}</SheetTitle>
              <Sidebar className="w-full" onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <Link to="/" className="flex items-center gap-1.5 whitespace-nowrap font-semibold text-foreground">
            <span className="grid size-8 place-items-center rounded-xl bg-saffron font-display text-xl text-stone-900 sm:size-10 sm:text-2xl">₹</span>
            <span className="font-display text-base leading-tight tracking-tight sm:text-xl">
              {t("bengaluru")}
              <span className="block font-sans text-xs font-medium tracking-wide text-muted-foreground">{t("costExplorer")}</span>
            </span>
          </Link>
        </div>

        <nav className={cn("hidden items-center gap-2 xl:gap-4", lang === "en" ? "lg:flex" : "xl:flex")} aria-label={t("navigation")}>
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
          <Select value={lang} onValueChange={code => { if (isLanguage(code)) setLang(code); }}>
            <SelectTrigger aria-label={t("language") + " · " + languageNames[lang]}
              className="h-9 w-auto gap-1.5 rounded-full bg-card px-2 text-sm font-medium sm:px-3">
              <Languages className="hidden size-4 min-[360px]:block" />
              <span>
                <span className="hidden min-[410px]:inline">{languageNames[lang]}</span>
                <span className="uppercase min-[410px]:hidden">{lang}</span>
              </span>
            </SelectTrigger>
            <SelectContent position="popper" align="end" className="min-w-40">
              {Object.entries(languageNames).map(([code, name]) => (
                <SelectItem key={code} value={code} lang={code} className="py-2.5">{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" className="size-9 rounded-full" aria-label={dark ? t("lightTheme") : t("darkTheme")} onClick={switchTheme}>
            {dark ? <Sun /> : <Moon />}
          </Button>
        </div>
      </div>
    </header>
  );
};
