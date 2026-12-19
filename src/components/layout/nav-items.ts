import { Building, Compass, Info, Mail, Map, ChartNoAxesCombined, Calculator, Swords, Utensils } from "lucide-react";
import type { MessageKey } from "@/lib/i18n-context";

export const NAV_ITEMS: Array<{ key: MessageKey; path: string; icon: typeof Compass }> = [
  { key: "navHome", path: "/", icon: Compass },
  { key: "navRentMap", path: "/explore", icon: Map },
  { key: "navBudget", path: "/lifestyle", icon: Calculator },
  { key: "navCompare", path: "/area-battle", icon: Swords },
  { key: "navAnalytics", path: "/analytics", icon: ChartNoAxesCombined },
  { key: "navRestaurants", path: "/restaurants", icon: Utensils },
  { key: "navRealEstate", path: "/real-estate", icon: Building },
  { key: "navAbout", path: "/about", icon: Info },
  { key: "navContact", path: "/contact", icon: Mail },
];
