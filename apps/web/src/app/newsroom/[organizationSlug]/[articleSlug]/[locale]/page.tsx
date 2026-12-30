import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicArticle, getPublishedArticleIndex, publicBasePath, publicSiteUrl } from "@/lib/public-seo";
import type { PublicArticleIndexEntry } from "@/lib/public-seo";
import "../../../newsroom.css";

type RouteParams = { organizationSlug: string; articleSlug: string; locale: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<RouteParams[]> {
  const entries = await getPublishedArticleIndex();
  const staticEntries = entries.length ? entries : [{
    organizationSlug: "_not-configured",
    articleSlug: "_not-configured",
    locale: "en" as const,
    lastModified: new Date(0).toISOString(),
  }];
  return staticEntries.map((entry: PublicArticleIndexEntry) => ({
    organizationSlug: entry.organizationSlug,
    articleSlug: entry.articleSlug,
    locale: entry.locale,
  }));
}

export async function generateMetadata({ params }: { params: Promise<RouteParams> }): Promise<Metadata> {
  const { organizationSlug, articleSlug, locale } = await params;
  const result = await getPublicArticle(organizationSlug, articleSlug, locale);
  if (!result) return { title: "Story not found | Open Newsroom", robots: { index: false, follow: false } };

  const { newsroom, article } = result;
  const canonical = `${publicBasePath}/newsroom/${encodeURIComponent(organizationSlug)}/${encodeURIComponent(articleSlug)}/${locale}/`;
  const description = article.summary || article.body.slice(0, 160);
  return {
    metadataBase: new URL(publicSiteUrl),
    title: `${article.title} | ${newsroom.name}`,
    description,
    alternates: { canonical },
    openGraph: {
      title: article.title,
      description,
      type: "article",
      url: canonical,
      siteName: newsroom.name,
      locale: locale === "ar" ? "ar_YE" : "en_US",
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt,
    },
    twitter: { card: "summary", title: article.title, description },
    robots: { index: true, follow: true },
  };
}

export default async function PublicArticlePage({ params }: { params: Promise<RouteParams> }) {
  const { organizationSlug, articleSlug, locale } = await params;
  const result = await getPublicArticle(organizationSlug, articleSlug, locale);
  if (!result) notFound();

  const { newsroom, article } = result;
  const ar = locale === "ar";
  const backHref = `${publicBasePath}/newsroom/`;
  return (
    <main className="public-newsroom" dir={ar ? "rtl" : "ltr"} lang={locale}>
      <header className="public-newsroom-header">
        <a className="public-newsroom-brand" href={backHref}><span>N</span> Open Newsroom</a>
        <div className="public-newsroom-tools"><a href={backHref}>{ar ? "العودة إلى غرفة الأخبار" : "Back to newsroom"}</a></div>
      </header>
      <section className="public-newsroom-hero">
        <p className="public-eyebrow">{ar ? "غرفة الأخبار" : "NEWSROOM"} · {newsroom.name}</p>
        <h1>{article.title}</h1>
        <p>{article.summary}</p>
      </section>
      <article className="public-article public-seo-article">
        <p className="public-eyebrow">{article.publishedAt ? new Date(article.publishedAt).toLocaleDateString(ar ? "ar-YE" : "en-US", { dateStyle: "long" }) : ""}</p>
        <div className="public-article-body">{article.body}</div>
      </article>
      <footer className="public-newsroom-footer"><span>OPEN NEWSROOM</span><span>{ar ? "نشر مستقل. معايير مفتوحة." : "Independent publishing. Open standards."}</span></footer>
    </main>
  );
}
