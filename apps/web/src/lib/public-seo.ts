export type PublicArticleIndexEntry = {
  organizationSlug: string;
  articleSlug: string;
  locale: "en" | "ar";
  lastModified: string;
};

export type PublicArticle = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  locale: "en" | "ar";
  publishedAt: string | null;
  updatedAt: string;
};

type PublicArticleResponse = {
  newsroom: { name: string; slug: string };
  article: PublicArticle;
};

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\\/$/, "");

export const publicSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://dawoodalbarakani.github.io").replace(/\\/$/, "");
export const publicBasePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "/open-newsroom").replace(/\\/$/, "");

export function articlePath(entry: PublicArticleIndexEntry) {
  return `${publicBasePath}/newsroom/${encodeURIComponent(entry.organizationSlug)}/${encodeURIComponent(entry.articleSlug)}/${entry.locale}/`;
}

export async function getPublishedArticleIndex(): Promise<PublicArticleIndexEntry[]> {
  if (!apiBase) return [];
  try {
    const response = await fetch(`${apiBase}/public/sitemap`, { cache: "force-cache" });
    if (!response.ok) return [];
    const payload = await response.json() as { entries?: PublicArticleIndexEntry[] };
    return Array.isArray(payload.entries) ? payload.entries.filter((entry) =>
      typeof entry.organizationSlug === "string" && typeof entry.articleSlug === "string" &&
      (entry.locale === "en" || entry.locale === "ar"),
    ) : [];
  } catch {
    return [];
  }
}

export async function getPublicArticle(organizationSlug: string, articleSlug: string, locale: string) {
  if (!apiBase || (locale !== "en" && locale !== "ar")) return null;
  try {
    const url = `${apiBase}/public/newsrooms/${encodeURIComponent(organizationSlug)}/articles/${encodeURIComponent(articleSlug)}?locale=${locale}`;
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) return null;
    return await response.json() as PublicArticleResponse;
  } catch {
    return null;
  }
}
