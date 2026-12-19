import { Link, useLocation } from "react-router-dom";
import { Home, PieChart, Info, Mail, Swords, SlidersHorizontal, Utensils, Building, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sidebar = ({ className, onNavigate }: { className?: string; onNavigate?: () => void }) => {
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/", icon: Home },
    { name: "Analytics", path: "/analytics", icon: PieChart },
    { name: "Rent map", path: "/explore", icon: MapPin },
    { name: "Area Battle", path: "/area-battle", icon: Swords },
    { name: "Restaurants", path: "/restaurants", icon: Utensils },
    { name: "Real estate", path: "/real-estate", icon: Building },
    { name: "Lifestyle calculator", path: "/lifestyle", icon: SlidersHorizontal },
    { name: "About us", path: "/about", icon: Info },
    { name: "Contact", path: "/contact", icon: Mail },
  ];

  return (
    <aside className={cn("sticky top-0 flex h-dvh w-64 shrink-0 flex-col overflow-y-auto border-r bg-card", className)}>
      <div>
        <div className="h-16 flex items-center px-6 border-b">
          <span className="text-lg font-semibold">
            Cost of Living
          </span>
        </div>
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "flex h-10 items-center gap-2 px-3 md:h-9 rounded-md text-sm font-medium transition-colors",
                  isActive
                    ? "border border-border bg-muted text-primary"
                    : "border border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                )}>
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};
