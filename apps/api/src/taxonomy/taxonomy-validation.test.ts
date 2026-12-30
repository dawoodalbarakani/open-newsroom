import { describe, expect, it } from "vitest";
import { normalizeCategoryIds } from "./taxonomy-validation";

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
