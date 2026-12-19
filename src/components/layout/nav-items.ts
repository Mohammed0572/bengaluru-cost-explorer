import { Building, Home, Info, Mail, MapPin, PieChart, SlidersHorizontal, Swords, Utensils } from "lucide-react";
import type { MessageKey } from "@/lib/i18n-context";

export const NAV_ITEMS: Array<{ key: MessageKey; path: string; icon: typeof Home }> = [
  { key: "navHome", path: "/", icon: Home },
  { key: "navRentMap", path: "/explore", icon: MapPin },
  { key: "navBudget", path: "/lifestyle", icon: SlidersHorizontal },
  { key: "navCompare", path: "/area-battle", icon: Swords },
  { key: "navAnalytics", path: "/analytics", icon: PieChart },
  { key: "navRestaurants", path: "/restaurants", icon: Utensils },
  { key: "navRealEstate", path: "/real-estate", icon: Building },
  { key: "navAbout", path: "/about", icon: Info },
  { key: "navContact", path: "/contact", icon: Mail },
];
