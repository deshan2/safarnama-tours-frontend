"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import en from "@/locales/en/common";
import ur from "@/locales/ur/common";
import ar from "@/locales/ar/common";

export type Language = "en" | "ur" | "ar";
export type TranslationKey = keyof typeof en;

const dictionaries: Record<Language, Record<string, unknown>> = {
  en,
  ur,
  ar,
};

function findNestedTranslation(source: unknown, key: string): string | undefined {
  if (!source || typeof source !== "object") return undefined;
  const record = source as Record<string, unknown>;
  const direct = record[key];
  if (typeof direct === "string") return direct;

  for (const value of Object.values(record)) {
    const nested = findNestedTranslation(value, key);
    if (nested) return nested;
  }

  return undefined;
}

type LanguageContextValue = {
  language: Language;
  direction: "ltr" | "rtl";
  ready: boolean;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("safarnama-language");

    if (saved === "en" || saved === "ur" || saved === "ar") {
      setLanguageState(saved);
    }

    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "en" ? "ltr" : "rtl";

    if (ready) {
      window.localStorage.setItem("safarnama-language", language);
    }
  }, [language, ready]);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      const translated = findNestedTranslation(dictionaries[language], key);
      if (translated) return translated;

      const fallback = findNestedTranslation(dictionaries.en, key);
      return fallback ?? key;
    },
    [language],
  );

  const value = useMemo(
    () => ({
      language,
      direction: language === "en" ? "ltr" as const : "rtl" as const,
      ready,
      setLanguage,
      t,
    }),
    [language, ready, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}
