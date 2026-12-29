import { describe, expect, it } from "vitest";
import { nextArticleStatus, validateArticleInput } from "./article-policy";

describe("article policy", () => {
  it("validates the localized draft contract", () => {
    expect(validateArticleInput({ title: "Story", slug: "قصة-جديدة", locale: "ar", summary: "", body: "Text" })).toEqual([]);
    expect(validateArticleInput({ title: "", slug: "../x", locale: "fr", summary: "x".repeat(301), body: "x".repeat(200001) })).toHaveLength(5);
  });

  it("only allows valid editorial state transitions", () => {
    expect(nextArticleStatus("draft", "submit_for_review")).toBe("in_review");
    expect(nextArticleStatus("in_review", "approve")).toBe("approved");
    expect(nextArticleStatus("in_review", "request_changes")).toBe("draft");
    expect(nextArticleStatus("approved", "publish")).toBe("published");
    expect(nextArticleStatus("published", "archive")).toBe("archived");
    expect(nextArticleStatus("draft", "publish")).toBeNull();
  });
});
