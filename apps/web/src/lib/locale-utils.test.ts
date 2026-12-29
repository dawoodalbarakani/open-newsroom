import { describe, expect, it } from "vitest";
import { localeDirection, normalizeLocale } from "./locale-utils";

describe("normalizeLocale", () => {
  it("accepts supported English and Arabic locale values", () => {
    expect(normalizeLocale("ar")).toBe("ar");
    expect(normalizeLocale("en")).toBe("en");
    expect(normalizeLocale("ar-YE")).toBe("ar");
    expect(normalizeLocale("AR")).toBe("ar");
  });

  it("falls back to English for unsupported or missing values", () => {
    expect(normalizeLocale("fr")).toBe("en");
    expect(normalizeLocale(null)).toBe("en");
    expect(normalizeLocale(undefined)).toBe("en");
  });
});

describe("localeDirection", () => {
  it("maps Arabic to RTL and English to LTR", () => {
    expect(localeDirection("ar")).toBe("rtl");
    expect(localeDirection("en")).toBe("ltr");
  });
});
