import { describe, expect, it } from "vitest";
import { normalizeCategoryInput, normalizePublicSearch } from "./public-taxonomy";

describe("normalizePublicSearch", () => {
  it("trims query, category and locale values", () => {
    expect(normalizePublicSearch({ query: "  climate  ", category: "  local-news ", locale: " ar " }))
      .toEqual({ query: "climate", category: "local-news", locale: "ar" });
  });
  it("accepts an empty search", () => {
    expect(normalizePublicSearch({})).toEqual({ query: "", category: "", locale: "" });
  });
  it("rejects overlong queries", () => {
    expect(() => normalizePublicSearch({ query: "x".repeat(121) })).toThrow("120 characters");
  });
  it("rejects malformed category slugs and unsupported locales", () => {
    expect(() => normalizePublicSearch({ category: "../private" })).toThrow("valid slug");
    expect(() => normalizePublicSearch({ locale: "fr" })).toThrow("Locale");
  });
});

describe("normalizeCategoryInput", () => {
  it("normalizes names and slugs", () => {
    expect(normalizeCategoryInput({ name: "  Local News ", slug: " LOCAL-NEWS ", description: " Updates " }))
      .toEqual({ name: "Local News", slug: "local-news", description: "Updates" });
  });
  it("rejects empty names and invalid slugs", () => {
    expect(() => normalizeCategoryInput({ name: " ", slug: "news" })).toThrow("name");
    expect(() => normalizeCategoryInput({ name: "News", slug: "News & Updates" })).toThrow("slug");
  });
});
