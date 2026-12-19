import type { NeighborhoodBudgetRank } from "./affordability";
import type { CostItem } from "./mock-data";

// Editorial highlights from the project's seed listings and Zomato Bangalore
// import (absin7, CC0). These are examples, not live menus or opening hours.
type Place = [name: string, detail: string, priceForTwo: number];
interface Profile {
  zone: string;
  metro?: "Purple" | "Green";
  summary: string;
  intro: string;
  kannada: string;
  places: Place[];
}

export const profiles: Record<string, Profile> = {
  Indiranagar: {
    zone: "East", metro: "Purple",
    summary: "Cafés, shopping and a lively evening scene along 100 Feet Road.",
    kannada: "12ನೇ ಮುಖ್ಯರಸ್ತೆಯಲ್ಲಿ ದೋಸೆ ಸವಿದು, 100 ಅಡಿ ರಸ್ತೆಯ ಅಂಗಡಿಗಳು ಮತ್ತು ಕಫೆಗಳಿಗೆ ಭೇಟಿ ನೀಡಿ.",
    intro: "Start with a dosa on 12th Main, browse the shops on 100 Feet Road, then settle into a brewpub for the evening.",
    places: [["The Rameshwaram Cafe", "12th Main Road · South Indian", 300], ["Toit Brewpub", "100 Feet Road · Pizza & craft beer", 2000]],
  },
  Halasuru: {
    zone: "Central", metro: "Purple",
    kannada: "ಮೆಟ್ರೋ ನಿಲ್ದಾಣದ ಬಳಿ ಊಟ ಮಾಡಿ, ಹಲಸೂರು ಕೆರೆ ಮತ್ತು ಟ್ಯಾಂಕ್ ರಸ್ತೆಯ ಕಫೆಗಳನ್ನು ಸುತ್ತಿ.",
    summary: "Lakeside cafés and quick bites near the metro.",
    intro: "Take the metro to Halasuru for a quick lunch near the station, then head towards the lake and the cafés on Tank Road.",
    places: [["New Taj", "Near Halasuru station · North Indian", 300], ["Moto Store & Café", "Tank Road · Café", 500]],
  },
  Banashankari: {
    zone: "South", metro: "Green",
    kannada: "ಮೂರನೇ ಹಂತದಲ್ಲಿ ಉಡುಪಿ ಊಟ ಸವಿಯಿರಿ. ಎರಡನೇ ಹಂತದಲ್ಲಿ ಕಫೆಗಳು ಮತ್ತು ಪಿಜ್ಜಾ ಅಂಗಡಿಗಳಿವೆ.",
    summary: "South Indian lunches and cafés around 2nd Stage.",
    intro: "Stop for an Udupi lunch in 3rd Stage or spend an afternoon exploring the cafés and pizza spots around 2nd Stage.",
    places: [["Addhuri Udupi Bhojana", "3rd Stage · South Indian", 300], ["Onesta", "2nd Stage · Pizza & café", 600]],
  },
  Hebbal: {
    zone: "North",
    kannada: "ವರ್ತುಲ ರಸ್ತೆಯಲ್ಲಿ ಕಾಠಿ ರೋಲ್ ಸವಿಯಿರಿ ಅಥವಾ ಭದ್ರಪ್ಪ ಲೇಔಟ್‌ನಲ್ಲಿ ಊಟ ಮಾಡಿ.",
    summary: "Quick bites along the ring road and neighbourhood restaurants.",
    intro: "Grab a kati roll near the ring road or sit down for a longer meal in Bhadrappa Layout.",
    places: [["Kolkata Famous Kati Rolls", "Ring Road · Rolls", 200], ["Royal Garden Restaurant", "Bhadrappa Layout · North Indian", 700]],
  },
  Marathahalli: {
    zone: "East",
    kannada: "ಹೊರ ವರ್ತುಲ ರಸ್ತೆಯ ಕಾಡುಬೀಸನಹಳ್ಳಿಯಿಂದ ಪಣತ್ತೂರು ಜಂಕ್ಷನ್‌ವರೆಗೆ ಹಲವು ಊಟದ ತಾಣಗಳಿವೆ.",
    summary: "Buffets and casual dining around the Outer Ring Road.",
    intro: "Along the Outer Ring Road, explore the restaurants around Kadubeesanahalli and the stretch towards Panathur Junction.",
    places: [["The Black Pearl", "Outer Ring Road · Buffet", 1500], ["Jalsa Gold", "Panathur Junction · North Indian", 1300]],
  },
  Whitefield: {
    zone: "East", metro: "Purple",
    summary: "Neighbourhood cafés and breweries around the tech parks.",
    kannada: "ಹಗದೂರು ಮುಖ್ಯರಸ್ತೆಯ ತಿಂಡಿ ಅಂಗಡಿಗಳಿಂದ ಇಪಿಐಪಿ ವಲಯದ ಬ್ರೂವರಿಗಳವರೆಗೆ ಹಲವು ಆಯ್ಕೆಗಳಿವೆ.",
    intro: "From quick bites on Hagadur Main Road to a brewery in the EPIP Zone, this part of the east has options for very different budgets.",
    places: [["Imperio Cafe", "Hagadur Main Road · Quick bites", 200], ["Windmills Craftworks", "EPIP Zone · Microbrewery", 2500]],
  },
  Koramangala: {
    zone: "South",
    kannada: "ಸೋನಿ ವರ್ಲ್ಡ್ ಸಿಗ್ನಲ್ ಬಳಿ ಆಂಧ್ರ ಬಿರಿಯಾನಿ ಅಥವಾ ಐದನೇ ಬ್ಲಾಕ್‌ನಲ್ಲಿ ಬರ್ಗರ್ ಸವಿಯಿರಿ.",
    summary: "Biryani, burgers and dessert stops around 5th Block.",
    intro: "Try Andhra biryani near Sony World Signal or meet friends for burgers in 5th Block.",
    places: [["Meghana Foods", "Near Sony World Signal · Biryani", 700], ["Truffles", "5th Block · Burgers", 900]],
  },
  Malleswaram: {
    zone: "North", metro: "Green",
    kannada: "ಏಳನೇ ಅಡ್ಡರಸ್ತೆಯಲ್ಲಿ ಉಪಾಹಾರ ಮುಗಿಸಿ ಎಂಟನೇ ಅಡ್ಡರಸ್ತೆಯ ಮಳಿಗೆಗಳನ್ನು ಸುತ್ತಿ.",
    summary: "Classic breakfast spots and the shops of 8th Cross.",
    intro: "Start with a South Indian breakfast on 7th Cross and wander through the shopping streets around 8th Cross.",
    places: [["CTR Shri Sagar", "7th Cross · South Indian", 250]],
  },
};

export interface Guide {
  name: string;
  variant: number;
  profile?: Profile;
  metro?: string;
  one?: NeighborhoodBudgetRank;
  two?: NeighborhoodBudgetRank;
  meal?: number;
  summary: string;
  categories: string[];
}

const metroByArea = new Map([
  ["Jayanagar", "Green"], ["Rajajinagar", "Green"], ["Yeshwanthpur", "Green"],
  ["MG Road", "Purple"], ["Vijayanagar", "Purple"], ["Kengeri", "Purple"],
]);

export function buildGuides(items: CostItem[], one: NeighborhoodBudgetRank[], two: NeighborhoodBudgetRank[]) {
  const singles = new Map(one.map(row => [row.area, row]));
  const doubles = new Map(two.map(row => [row.area, row]));
  const grouped = new Map<string, CostItem[]>();
  for (const item of items) {
    if (item.area === "All Areas") continue;
    const group = grouped.get(item.area) ?? [];
    group.push(item);
    grouped.set(item.area, group);
  }
  const names = [...new Set([...Object.keys(profiles), ...Array.from(grouped.keys()).sort()])];
  return names.map((name, variant): Guide => {
    const profile = Object.prototype.hasOwnProperty.call(profiles, name) ? profiles[name] : undefined;
    const rows = grouped.get(name) ?? [];
    const dining = rows.find(row => row.unit === "meal for two");
    const meal = profile ? Math.min(...profile.places.map(place => place[2])) : dining?.median_price ?? dining?.avg_price ?? undefined;
    const categories = [...new Set(rows.map(row => row.category))];
    return {
      name, variant, profile, meal, categories,
      one: singles.get(name), two: doubles.get(name),
      metro: profile?.metro ?? metroByArea.get(name),
      summary: profile?.summary ?? [...new Set(rows.map(row => row.item))].slice(0, 3).join(" · "),
    };
  });
}

export type GuideFilter = "all" | "rent" | "Purple" | "Green" | "meal";

export function filterGuides(guides: Guide[], filter: GuideFilter, search: string) {
  const query = search.trim().toLowerCase();
  return guides.filter(guide => {
    if (!guide.name.toLowerCase().includes(query)) return false;
    switch (filter) {
      case "rent": return guide.one != null && guide.one.rentMedian <= 15000;
      case "meal": return guide.meal != null && guide.meal <= 300;
      case "all": return true;
      default: return guide.metro === filter;
    }
  });
}

export function medianRent(rows: NeighborhoodBudgetRank[]) {
  if (rows.length < 2) return null;
  const values = rows.map(row => row.rentMedian).sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  return Math.round((values[mid] + values[values.length - 1 - mid]) / 2);
}

export function quickBudget(limit: string, expenses: string, rent?: number) {
  if (!expenses.trim() || rent == null || !Number.isFinite(+limit) || !Number.isFinite(+expenses) || +limit <= 0 || +expenses < 0) return null;
  const total = rent + Number(expenses);
  return { total, remaining: Number(limit) - total };
}
