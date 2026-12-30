export type PublicArticleRecord = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  locale: string;
  publishedAt: Date | null;
  updatedAt: Date;
  body?: string;
};

export function toPublicArticle<T extends PublicArticleRecord>(article: T) {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    summary: article.summary,
    locale: article.locale,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    ...(article.body === undefined ? {} : { body: article.body }),
  };
}
