import { describe, expect, it } from "vitest";
import { newsroomStories } from "../content/stories";

describe("newsroom content", () => {
  it("provides unique story titles and categories", () => {
    expect(newsroomStories.length).toBeGreaterThan(0);
    expect(new Set(newsroomStories.map((story) => story.title)).size).toBe(newsroomStories.length);
    expect(newsroomStories.every((story) => story.category.length > 0)).toBe(true);
  });
});
