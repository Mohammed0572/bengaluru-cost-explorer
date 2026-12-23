import { Link, useLocation } from "react-router-dom";
import { Building2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n-context";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

export const Sidebar = ({ className, onNavigate }: { className?: string; onNavigate?: () => void }) => {
  const location = useLocation();
  const { t } = useLanguage();

  return (
    <aside className={cn("flex h-full w-64 shrink-0 flex-col overflow-y-auto bg-card", className)}>
      <div className="flex h-16 items-center gap-2 border-b px-5">
        <Building2 className="size-5 text-primary" />
        <span className="text-base font-semibold">{t("brand")}</span>
      </div>
      <nav className="space-y-1 p-3" aria-label={t("navigation")}>
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "flex min-h-10 items-center gap-2.5 rounded-md px-3 text-sm font-medium transition-colors",
                isActive
                  ? "border border-border bg-muted text-primary"
                  : "border border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {t(item.key)}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
