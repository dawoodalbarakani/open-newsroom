export type ArticleLocale = "en" | "ar";
export type ArticleStatus = "draft" | "in_review" | "approved" | "scheduled" | "published" | "archived";
export type ArticleWorkflowAction = "submit_for_review" | "approve" | "request_changes" | "publish" | "archive";

export const ARTICLE_STATUSES: readonly ArticleStatus[] = ["draft", "in_review", "approved", "scheduled", "published", "archived"];

export interface ArticleInput {
  title: string;
  slug: string;
  locale: ArticleLocale;
  summary: string;
  body: string;
}

export function normalizeSlug(value: string): string {
  return value.normalize("NFKC").trim().toLocaleLowerCase()
    .replace(/[\s_]+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export function validateArticleInput(input: { title?: string; slug?: string; locale?: string; summary?: string; body?: string }): string[] {
  const errors: string[] = [];
  if (!input.title?.trim()) errors.push("Title is required");
  else if (input.title.trim().length > 180) errors.push("Title must be 180 characters or fewer");
  if (!input.slug || !/^[a-z0-9\u0600-\u06FF]+(?:-[a-z0-9\u0600-\u06FF]+)*$/u.test(input.slug)) errors.push("Slug must contain lowercase letters, numbers, Arabic letters, and hyphens only");
  else if (input.slug.length > 180) errors.push("Slug must be 180 characters or fewer");
  if (input.locale !== "en" && input.locale !== "ar") errors.push("Locale must be en or ar");
  if (typeof input.summary !== "string" || input.summary.length > 300) errors.push("Summary must be 300 characters or fewer");
  if (typeof input.body !== "string" || input.body.length > 200_000) errors.push("Body must be 200000 characters or fewer");
  return errors;
}

export function nextArticleStatus(current: ArticleStatus, action: ArticleWorkflowAction): ArticleStatus | null {
  const transitions: Record<ArticleWorkflowAction, Partial<Record<ArticleStatus, ArticleStatus>>> = {
    submit_for_review: { draft: "in_review" }, approve: { in_review: "approved" },
    request_changes: { in_review: "draft" }, publish: { approved: "published" }, archive: { published: "archived" },
  };
  return transitions[action][current] ?? null;
}
