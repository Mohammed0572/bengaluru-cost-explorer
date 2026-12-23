import { useEffect, useMemo, useState, type ReactNode } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { en } from "./locales/en";
import { LanguageContext, isLanguage, languageNames, loadMessages, translator, type Language } from "./i18n-context";

const STORAGE_KEY = "bengaluru-lang";

function readInitialLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isLanguage(stored) ? stored : "en";
  } catch {
    return "en";
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [selection, setLang] = useState<Language>(readInitialLanguage);
  const { data, isError, refetch } = useQuery({
    queryKey: ["messages", selection],
    queryFn: async () => ({ lang: selection, messages: await loadMessages[selection]() }),
    initialData: selection === "en" ? { lang: selection, messages: en } : undefined,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    retry: 1,
  });
  const lang = data?.lang ?? "en";
  const messages = data?.messages ?? en;

  useEffect(() => {
    document.documentElement.lang = lang;
    if (!data) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage restrictions
    }
  }, [data, lang]);

  const value = useMemo(() => ({ ...translator(lang, messages), setLang }), [lang, messages]);

  return (
    <LanguageContext.Provider value={value}>
      {isError && (
        <p role="alert" className="p-3 text-center">
          {messages.languageError} · {languageNames[selection]}{" "}
          <button className="underline" onClick={() => void refetch()}>{messages.retry}</button>
        </p>
      )}
      {children}
    </LanguageContext.Provider>
  );
}
