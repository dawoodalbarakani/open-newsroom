export type ArticleLocale = "en" | "ar";
export type ArticleStatus = "draft" | "in_review" | "approved" | "scheduled" | "published" | "archived";

export const ARTICLE_STATUSES: readonly ArticleStatus[] = [
  "draft",
  "in_review",
  "approved",
  "scheduled",
  "published",
  "archived",
];

export interface ArticleInput {
  title: string;
  slug: string;
  locale: ArticleLocale;
  summary: string;
}

export function normalizeSlug(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function validateArticleInput(input: { title?: string; slug?: string; locale?: string; summary?: string }): string[] {
  const errors: string[] = [];

  if (!input.title?.trim()) errors.push("Title is required");
  if (!input.slug || !/^[a-z0-9\u0600-\u06FF]+(?:-[a-z0-9\u0600-\u06FF]+)*$/u.test(input.slug)) {
    errors.push("Slug must contain lowercase letters, numbers, Arabic letters, and hyphens only");
  }
  if (input.locale !== "en" && input.locale !== "ar") errors.push("Locale must be en or ar");
  if (typeof input.summary !== "string" || input.summary.length > 300) {
    errors.push("Summary must be 300 characters or fewer");
  }

  return errors;
}
