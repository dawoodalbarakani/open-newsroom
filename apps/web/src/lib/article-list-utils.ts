export type ArticleStatus = "draft" | "in_review" | "approved" | "scheduled" | "published" | "archived";

export const articleStatuses: ArticleStatus[] = ["draft", "in_review", "approved", "scheduled", "published", "archived"];

export function articleStatusLabel(status: ArticleStatus, locale: "en" | "ar" = "en"): string {
  const labels: Record<ArticleStatus, { en: string; ar: string }> = {
    draft: { en: "Draft", ar: "مسودة" },
    in_review: { en: "In review", ar: "قيد المراجعة" },
    approved: { en: "Approved", ar: "معتمد" },
    scheduled: { en: "Scheduled", ar: "مجدول" },
    published: { en: "Published", ar: "منشور" },
    archived: { en: "Archived", ar: "مؤرشف" },
  };
  return labels[status][locale];
}

export function createArticleSlug(title: string): string {
  return title
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
