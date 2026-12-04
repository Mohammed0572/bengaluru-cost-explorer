import { Link, useLocation } from "react-router-dom";
import { Home, PieChart, Info, Mail, Swords, SlidersHorizontal, Utensils, Building } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sidebar = ({ className }: { className?: string }) => {
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/", icon: Home },
    { name: "Analytics", path: "/analytics", icon: PieChart },
    { name: "Area Battle", path: "/area-battle", icon: Swords },
    { name: "Restaurants", path: "/restaurants", icon: Utensils },
    { name: "Real Estate", path: "/real-estate", icon: Building },
    { name: "Lifestyle Calculator", path: "/lifestyle", icon: SlidersHorizontal },
    { name: "About Us", path: "/about", icon: Info },
    { name: "Contact", path: "/contact", icon: Mail },
  ];

  return (
    <aside className={cn("w-64 border-r bg-card flex flex-col justify-between h-screen sticky top-0", className)}>
      <div>
        <div className="h-16 flex items-center px-6 border-b">
          <h1 className="font-semibold text-lg tracking-tight text-foreground">
            Cost Explorer
          </h1>
        </div>
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  isActive
                    ? "border border-primary/25 bg-primary/10 text-primary"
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
