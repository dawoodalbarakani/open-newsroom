import { describe, expect, it } from "vitest";
import { toPublicArticle } from "./public-newsroom";

describe("toPublicArticle", () => {
  const record = {
    id: "article-1", title: "Public story", slug: "public-story", summary: "A public summary",
    locale: "en", publishedAt: new Date("2026-12-01T10:00:00Z"), updatedAt: new Date("2026-12-01T10:00:00Z"),
    body: "Story body", authorId: "private-user", organizationId: "private-org", status: "published",
  };

  it("returns public article fields without internal tenant and author data", () => {
    const result = toPublicArticle(record);
    expect(result).toEqual({
      id: "article-1", title: "Public story", slug: "public-story", summary: "A public summary",
      locale: "en", publishedAt: record.publishedAt, updatedAt: record.updatedAt, body: "Story body",
    });
    expect(result).not.toHaveProperty("authorId");
    expect(result).not.toHaveProperty("organizationId");
    expect(result).not.toHaveProperty("status");
  });

  it("omits the body from listing projections", () => {
    const { body: _body, ...listingRecord } = record;
    expect(toPublicArticle(listingRecord)).not.toHaveProperty("body");
  });
});
