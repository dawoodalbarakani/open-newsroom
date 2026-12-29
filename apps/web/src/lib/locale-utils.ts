export type Locale = "en" | "ar";
export type TextDirection = "ltr" | "rtl";

export function normalizeLocale(value: unknown): Locale {
  return value === "ar" ? "ar" : "en";
}

export function localeDirection(locale: Locale): TextDirection {
  return locale === "ar" ? "rtl" : "ltr";
}
