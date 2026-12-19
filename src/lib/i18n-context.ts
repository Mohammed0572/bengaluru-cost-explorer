import { createContext, useContext } from "react";

export type Language = "en" | "kn";

export const MESSAGES = {
  en: {
    brand: "Cost of Living",
    navHome: "Home",
    navAnalytics: "Analytics",
    navRentMap: "Rent map",
    navCompare: "Compare",
    navRestaurants: "Restaurants",
    navRealEstate: "Real estate",
    navBudget: "Budget",
    navAbout: "About",
    navContact: "Contact",
    toggleLangLabel: "ಕನ್ನಡ",
    toggleLangAria: "Switch language to Kannada",
    openNav: "Open navigation",
    loadingPage: "Loading page…",
    loadingPrices: "Loading prices",
    guideLabel: "Bengaluru cost guide",
    sampleSuffix: " · Sample prices",
    heroTitle: "Cost of living by neighborhood",
    heroSubtitle: "Compare local prices, from a 1BHK in Indiranagar to a masala dosa in Jayanagar",
    searchPlaceholder: "Search rent, dosa, metro…",
    searchAria: "Search prices by item or category",
    voiceStart: "Search by voice",
    voiceStop: "Stop listening",
    voiceListening: "Listening…",
    clearFilters: "Clear filters",
    allAreas: "All neighborhoods",
    stat1Bhk: "1BHK rent (median/avg)",
    stat2Bhk: "2BHK rent (median/avg)",
    statMatching: "Matching prices",
    statCategories: "Categories",
    contributeTitle: "Contribute a price",
    contributeSubtitle: "What did you pay in your neighborhood?",
    catAll: "All",
    catHousing: "Housing",
    catFood: "Food",
    catTransportation: "Transport",
    catUtilities: "Utilities",
    catEntertainment: "Fun",
    catFitness: "Fitness",
    catHealthcare: "Healthcare",
    itemsUnit: "items",
    itemUnit: "item",
    ofTotal: "of",
  },
  kn: {
    brand: "ಬೆಂಗಳೂರು ಖರ್ಚು",
    navHome: "ಮುಖಪುಟ",
    navAnalytics: "ವಿಶ್ಲೇಷಣೆ",
    navRentMap: "ಬಾಡಿಗೆ ನಕ್ಷೆ",
    navCompare: "ಹೋಲಿಕೆ",
    navRestaurants: "ರೆಸ್ಟೋರೆಂಟ್",
    navRealEstate: "ರಿಯಲ್ ಎಸ್ಟೇಟ್",
    navBudget: "ಬಜೆಟ್",
    navAbout: "ನಮ್ಮ ಬಗ್ಗೆ",
    navContact: "ಸಂಪರ್ಕ",
    toggleLangLabel: "English",
    toggleLangAria: "Switch language to English",
    openNav: "ನ್ಯಾವಿಗೇಶನ್ ತೆರೆಯಿರಿ",
    loadingPage: "ಪುಟ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    loadingPrices: "ಬೆಲೆಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ",
    guideLabel: "ಬೆಂಗಳೂರು ಜೀವನ ವೆಚ್ಚ ಮಾರ್ಗದರ್ಶಿ",
    sampleSuffix: " · ಮಾದರಿ ಬೆಲೆಗಳು",
    heroTitle: "ಪ್ರದೇಶವಾರು ಜೀವನ ವೆಚ್ಚ",
    heroSubtitle: "ಇಂದಿರಾನಗರದ 1BHK ನಿಂದ ಜಯನಗರದ ಮಸಾಲೆ ದೋಸೆವರೆಗೆ ಸ್ಥಳೀಯ ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಿ",
    searchPlaceholder: "ಬಾಡಿಗೆ, ದೋಸೆ, ಮೆಟ್ರೋ ಹುಡುಕಿ…",
    searchAria: "ವಸ್ತು ಅಥವಾ ವರ್ಗದ ಮೂಲಕ ಬೆಲೆಗಳನ್ನು ಹುಡುಕಿ",
    voiceStart: "ಧ್ವನಿ ಮೂಲಕ ಹುಡುಕಿ",
    voiceStop: "ಆಲಿಸುವುದನ್ನು ನಿಲ್ಲಿಸಿ",
    voiceListening: "ಆಲಿಸಲಾಗುತ್ತಿದೆ…",
    clearFilters: "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ",
    allAreas: "ಎಲ್ಲಾ ಪ್ರದೇಶಗಳು",
    stat1Bhk: "1BHK ಬಾಡಿಗೆ (ಮಧ್ಯಮ/ಸರಾಸರಿ)",
    stat2Bhk: "2BHK ಬಾಡಿಗೆ (ಮಧ್ಯಮ/ಸರಾಸರಿ)",
    statMatching: "ಹೊಂದಾಣಿಕೆಯ ಬೆಲೆಗಳು",
    statCategories: "ವರ್ಗಗಳು",
    contributeTitle: "ಬೆಲೆಯನ್ನು ಸೇರಿಸಿ",
    contributeSubtitle: "ನಿಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ ನೀವು ಎಷ್ಟು ಪಾವತಿಸಿದಿರಿ?",
    catAll: "ಎಲ್ಲಾ",
    catHousing: "ವಸತಿ",
    catFood: "ಆಹಾರ",
    catTransportation: "ಸಾರಿಗೆ",
    catUtilities: "ಬಿಲ್‌ಗಳು",
    catEntertainment: "ಮನರಂಜನೆ",
    catFitness: "ಫಿಟ್ನೆಸ್",
    catHealthcare: "ಆರೋಗ್ಯ",
    itemsUnit: "ವಸ್ತುಗಳು",
    itemUnit: "ವಸ್ತು",
    ofTotal: "ರಲ್ಲಿ",
  },
} as const;

export type MessageKey = keyof typeof MESSAGES.en;

export interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: MessageKey) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: "en",
      setLang: () => {},
      toggleLang: () => {},
      t: (key) => MESSAGES.en[key],
    };
  }
  return ctx;
}
