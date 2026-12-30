import { describe, expect, it } from "vitest";
import { articleUpdatePayload, isArticleDirty, type ArticleEditorValues } from "./article-editor-utils";

const saved: ArticleEditorValues = {
  title: "خبر اليوم",
  slug: "خبر-اليوم",
  summary: "ملخص",
  body: "نص المقال",
  locale: "ar",
};

describe("isArticleDirty", () => {
  it("recognizes an unchanged article", () => {
    expect(isArticleDirty(saved, { ...saved })).toBe(false);
  });

  it("recognizes changes to any editable field", () => {
    expect(isArticleDirty({ ...saved, body: "نص محدث" }, saved)).toBe(true);
  });
});

describe("articleUpdatePayload", () => {
  it("trims metadata without changing article body whitespace", () => {
    expect(articleUpdatePayload({ ...saved, title: "  عنوان  ", slug: " عنوان ", summary: " ملخص " }))
      .toEqual({ ...saved, title: "عنوان", slug: "عنوان", summary: "ملخص" });
  });
});
