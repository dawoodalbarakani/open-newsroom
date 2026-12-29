import { describe, expect, it } from "vitest";
import { articleStatusLabel, createArticleSlug } from "./article-list-utils";

describe("createArticleSlug", () => {
  it("normalizes English titles into lowercase hyphenated slugs", () => {
    expect(createArticleSlug("  A New Story: Today! ")).toBe("a-new-story-today");
  });

  it("preserves Arabic letters in generated slugs", () => {
    expect(createArticleSlug("أخبار اليمن اليوم")).toBe("أخبار-اليمن-اليوم");
  });

  it("returns an empty slug for punctuation-only titles", () => {
    expect(createArticleSlug("!? — ")).toBe("");
  });
});

describe("articleStatusLabel", () => {
  it("provides a readable label for every workflow state", () => {
    expect(articleStatusLabel("in_review")).toBe("In review");
    expect(articleStatusLabel("published")).toBe("Published");
    expect(articleStatusLabel("in_review", "ar")).toBe("قيد المراجعة");
    expect(articleStatusLabel("published", "ar")).toBe("منشور");
  });
});
