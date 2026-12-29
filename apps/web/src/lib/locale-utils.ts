export type Locale = "en" | "ar";
export type TextDirection = "ltr" | "rtl";

export function normalizeLocale(value: unknown): Locale {
  return typeof value === "string" && value.trim().toLowerCase().split("-")[0] === "ar" ? "ar" : "en";
}

export function localeDirection(locale: Locale): TextDirection {
  return locale === "ar" ? "rtl" : "ltr";
}
