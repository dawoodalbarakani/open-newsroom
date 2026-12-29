"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { localeDirection, normalizeLocale, type Locale } from "@/lib/locale-utils";

const STORAGE_KEY = "open-newsroom.locale";

type LocaleContextValue = {
  locale: Locale;
  direction: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside LocaleProvider");
  return value;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [hydrated, setHydrated] = useState(false);
  const direction = localeDirection(locale);

  useEffect(() => {
    try {
      setLocaleState(normalizeLocale(window.localStorage.getItem(STORAGE_KEY)));
    } catch {
      // Keep the default locale when browser storage is unavailable.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
    document.body.dir = direction;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Locale still applies for this session when storage is unavailable.
    }
  }, [locale, direction, hydrated]);

  function setLocale(nextLocale: Locale) {
    setLocaleState(normalizeLocale(nextLocale));
  }

  function toggleLocale() {
    setLocaleState((current) => current === "ar" ? "en" : "ar");
  }

  return (
    <LocaleContext.Provider value={{ locale, direction, setLocale, toggleLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}
