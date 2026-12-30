import { describe, expect, it } from "vitest";
import { normalizeCategoryIds, normalizeCategoryInput } from "./taxonomy-validation";

describe("normalizeCategoryIds", () => {
  it("accepts an empty assignment and unique UUIDs", () => {
    expect(normalizeCategoryIds([])).toEqual([]);
    expect(normalizeCategoryIds(["123e4567-e89b-42d3-a456-426614174000"])).toHaveLength(1);
  });
  it("rejects non-arrays, invalid UUIDs and oversized assignments", () => {
    expect(() => normalizeCategoryIds("category")).toThrow("UUIDs");
    expect(() => normalizeCategoryIds(["not-a-uuid"])).toThrow("UUIDs");
    expect(() => normalizeCategoryIds(Array.from({ length: 51 }, (_, i) => `123e4567-e89b-42d3-a456-${String(i).padStart(12, "0")}`))).toThrow("UUIDs");
  });
  it("rejects duplicate category IDs", () => {
    const id = "123e4567-e89b-42d3-a456-426614174000";
    expect(() => normalizeCategoryIds([id, id])).toThrow("duplicates");
  });
});

describe("normalizeCategoryInput", () => {
  it("trims category fields and normalizes the slug", () => {
    expect(normalizeCategoryInput({ name: " Local News ", slug: " LOCAL-NEWS ", description: " Updates " }))
      .toEqual({ name: "Local News", slug: "local-news", description: "Updates" });
  });
  it("rejects missing names, malformed slugs and overlong descriptions", () => {
    expect(() => normalizeCategoryInput({ name: " ", slug: "news" })).toThrow("name");
    expect(() => normalizeCategoryInput({ name: "News", slug: "News & Updates" })).toThrow("slug");
    expect(() => normalizeCategoryInput({ name: "News", slug: "news", description: "x".repeat(241) })).toThrow("description");
  });
});
