import type { ArticleInput } from "@open-newsroom/content";

export type NewsroomStory = Omit<ArticleInput, "body"> & { category: string };

export const newsroomStories: NewsroomStory[] = [
  { category: "Platform", title: "A clearer way to publish the stories that matter.", slug: "clearer-way-to-publish", locale: "en", summary: "Open Newsroom brings official announcements, press releases, and editorial updates into one open platform." },
  { category: "Open source", title: "Built to belong to the people who publish.", slug: "built-to-belong", locale: "en", summary: "Own your content, host your newsroom, and distribute stories through open standards." },
  { category: "Multilingual", title: "One newsroom. Every language.", slug: "one-newsroom-every-language", locale: "en", summary: "Designed for Arabic and English from the foundations, with right-to-left and left-to-right experiences." },
];
