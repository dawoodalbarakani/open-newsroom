import { describe, expect, it } from "vitest";
import { nextArticleStatus, normalizeSlug, validateArticleInput } from "./article";

describe("normalizeSlug", () => {
  it("normalizes Latin and Arabic titles into URL-safe slugs", () => {
    expect(normalizeSlug("New Product Launch")).toBe("new-product-launch");
    expect(normalizeSlug("إطلاق منتج جديد")).toBe("إطلاق-منتج-جديد");
  });
});

describe("validateArticleInput", () => {
  it("accepts a valid localized article", () => {
    expect(validateArticleInput({ title: "Launch", slug: "launch", locale: "en", summary: "A short summary", body: "Story body" })).toEqual([]);
  });

  it("rejects blank titles, malformed slugs, unsupported locales, and oversized fields", () => {
    expect(validateArticleInput({ title: " ", slug: "../admin", locale: "fr", summary: "x".repeat(301), body: "x".repeat(200001) })).toEqual([
      "Title is required",
      "Slug must contain lowercase letters, numbers, Arabic letters, and hyphens only",
      "Locale must be en or ar",
      "Summary must be 300 characters or fewer",
      "Body must be 200000 characters or fewer",
    ]);
  });
});

describe("nextArticleStatus", () => {
  it("enforces the editorial state machine", () => {
    expect(nextArticleStatus("draft", "submit_for_review")).toBe("in_review");
    expect(nextArticleStatus("in_review", "approve")).toBe("approved");
    expect(nextArticleStatus("in_review", "request_changes")).toBe("draft");
    expect(nextArticleStatus("approved", "publish")).toBe("published");
    expect(nextArticleStatus("published", "archive")).toBe("archived");
  });
  it("rejects invalid transitions", () => {
    expect(nextArticleStatus("draft", "publish")).toBeNull();
    expect(nextArticleStatus("published", "approve")).toBeNull();
    expect(nextArticleStatus("archived", "archive")).toBeNull();
  });
});
