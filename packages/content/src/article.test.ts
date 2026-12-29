import { describe, expect, it } from "vitest";
import { normalizeSlug, validateArticleInput } from "./article";

describe("normalizeSlug", () => {
  it("normalizes Latin and Arabic titles into URL-safe slugs", () => {
    expect(normalizeSlug("New Product Launch")).toBe("new-product-launch");
    expect(normalizeSlug("إطلاق منتج جديد")).toBe("إطلاق-منتج-جديد");
  });
});

describe("validateArticleInput", () => {
  it("accepts a valid localized article", () => {
    expect(validateArticleInput({ title: "Launch", slug: "launch", locale: "en", summary: "A short summary" })).toEqual([]);
  });

  it("rejects blank titles, malformed slugs, unsupported locales, and oversized summaries", () => {
    expect(validateArticleInput({ title: " ", slug: "../admin", locale: "fr", summary: "x".repeat(301) })).toEqual([
      "Title is required",
      "Slug must contain lowercase letters, numbers, Arabic letters, and hyphens only",
      "Locale must be en or ar",
      "Summary must be 300 characters or fewer",
    ]);
  });
});
