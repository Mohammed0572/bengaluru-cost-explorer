import { createContext, useContext } from "react";
import { en, type Messages } from "./locales/en.ts";

export const languageNames = {
  en: "English", kn: "ಕನ್ನಡ", te: "తెలుగు", hi: "हिन्दी", ta: "தமிழ்", ml: "മലയാളം",
};
export type Language = keyof typeof languageNames;
export const loadMessages = {
  en: async () => en,
  kn: async () => (await import("./locales/kn.ts")).kn,
  te: async () => (await import("./locales/te.ts")).te,
  hi: async () => (await import("./locales/hi.ts")).hi,
  ta: async () => (await import("./locales/ta.ts")).ta,
  ml: async () => (await import("./locales/ml.ts")).ml,
} satisfies Record<Language, () => Promise<Messages>>;
export type MessageKey = keyof typeof en;

export function isLanguage(code: string | null): code is Language {
  return code !== null && Object.prototype.hasOwnProperty.call(languageNames, code);
}

const labels = new Map((Object.keys(en) as MessageKey[]).map(key => [en[key].toLowerCase(), key]));
labels.set("café", "cafe");
labels.set("crowdsourced", "communityContribution");
labels.set("seed baseline", "baseline");
labels.set("transportation", "catTransportation");
labels.set("fitness & lifestyle", "catFitness");
labels.set("entertainment", "catEntertainment");
labels.set("all areas", "allAreas");

export function translator(lang: Language, messages: Messages) {
  const t = (key: MessageKey) => messages[key];
  // Translate known display values only. Keep API identifiers and proper names intact.
  const label = (value: string): string => {
    if (lang === "en") return value;
    const key = labels.get(value.toLowerCase());
    if (key) return t(key);
    if (/^\d\s*(?:BHK|RK) Rent$/i.test(value)) return value.replace(/Rent$/i, t("rent"));
    return value;
  };
  return { lang, t, label };
}

export type LanguageContextValue = ReturnType<typeof translator> & {
  setLang: (lang: Language) => void;
};

export const LanguageContext = createContext<LanguageContextValue>({
  ...translator("en", en),
  setLang: () => {},
});

export function useLanguage() {
  return useContext(LanguageContext);
}
