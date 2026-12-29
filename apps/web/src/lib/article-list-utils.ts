export type ArticleStatus = "draft" | "in_review" | "approved" | "scheduled" | "published" | "archived";

export const articleStatuses: ArticleStatus[] = ["draft", "in_review", "approved", "scheduled", "published", "archived"];

export function articleStatusLabel(status: ArticleStatus): string {
  const labels: Record<ArticleStatus, string> = {
    draft: "Draft",
    in_review: "In review",
    approved: "Approved",
    scheduled: "Scheduled",
    published: "Published",
    archived: "Archived",
  };
  return labels[status];
}

export function createArticleSlug(title: string): string {
  return title
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
