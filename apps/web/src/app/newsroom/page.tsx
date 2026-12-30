"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiRequest } from "@/lib/api";
import "./newsroom.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Article = {
  id: string; title: string; slug: string; summary: string; locale: "en" | "ar";
  publishedAt: string | null; updatedAt: string; body?: string;
};
type Category = { id: string; name: string; slug: string; description: string };
type NewsroomResponse = { newsroom: { name: string; slug: string }; articles: Article[] };
type ArticleResponse = { newsroom: { name: string; slug: string }; article: Article };
type CategoriesResponse = { categories: Category[] };

export default function PublicNewsroomPage() {
  const [organizationSlug, setOrganizationSlug] = useState("");
  const [locale, setLocale] = useState<"en" | "ar">("en");
  const [newsroom, setNewsroom] = useState<NewsroomResponse["newsroom"] | null>(null);
  const [items, setItems] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!submitted || !organizationSlug.trim()) return;
    let cancelled = false;
    setLoading(true); setError(""); setArticle(null);
    const params = new URLSearchParams({ locale });
    if (searchTerm) params.set("q", searchTerm);
    if (category) params.set("category", category);
    Promise.all([
      apiRequest<NewsroomResponse>(`/public/newsrooms/${encodeURIComponent(organizationSlug.trim())}/articles?${params.toString()}`),
      apiRequest<CategoriesResponse>(`/public/newsrooms/${encodeURIComponent(organizationSlug.trim())}/categories`),
    ])
      .then(([result, taxonomy]) => {
        if (!cancelled) {
          setNewsroom(result.newsroom); setItems(result.articles); setCategories(taxonomy.categories);
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Unable to load this newsroom");
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [organizationSlug, locale, searchTerm, category, submitted]);

  async function openArticle(slug: string) {
    setLoading(true); setError("");
    try {
      const result = await apiRequest<ArticleResponse>(`/public/newsrooms/${encodeURIComponent(organizationSlug.trim())}/articles/${encodeURIComponent(slug)}?locale=${locale}`);
      setNewsroom(result.newsroom); setArticle(result.article);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load this story");
    } finally { setLoading(false); }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchTerm(searchDraft.trim());
  }

  const isArabic = locale === "ar";
  return (
    <main className="public-newsroom" dir={isArabic ? "rtl" : "ltr"}>
      <header className="public-newsroom-header">
        <a className="public-newsroom-brand" href={basePath || "/"}><span>N</span> Open Newsroom</a>
        <div className="public-newsroom-tools">
          <label className="sr-only" htmlFor="newsroom-locale">Language</label>
          <select id="newsroom-locale" value={locale} onChange={(event) => setLocale(event.target.value as "en" | "ar")}><option value="en">English</option><option value="ar">العربية</option></select>
          <a href="https://github.com/dawoodalbarakani/open-newsroom">About the platform ↗</a>
        </div>
      </header>
      <section className="public-newsroom-hero">
        <p className="public-eyebrow">{isArabic ? "منصة النشر المفتوحة" : "THE OPEN PUBLISHING PLATFORM"}</p>
        <h1>{newsroom?.name ?? (isArabic ? "غرفة أخبارك." : "Your newsroom.")}</h1>
        <p>{isArabic ? "الأخبار والإعلانات والقصص المنشورة، في مكان واحد." : "News, announcements and stories — published in one place."}</p>
        {!submitted && <form className="newsroom-lookup" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
          <label htmlFor="organization-slug">{isArabic ? "معرّف غرفة الأخبار" : "Newsroom identifier"}</label>
          <div><input id="organization-slug" value={organizationSlug} onChange={(event) => setOrganizationSlug(event.target.value)} placeholder="your-newsroom" required /><button type="submit">{isArabic ? "عرض الأخبار" : "View newsroom"}</button></div>
        </form>}
      </section>
      <section className="public-newsroom-content">
        {newsroom && <div className="public-section-heading"><div><p className="public-eyebrow">{isArabic ? "أحدث المنشورات" : "LATEST STORIES"}</p><h2>{isArabic ? "من غرفة الأخبار" : "From the newsroom"}</h2></div>{article && <button className="back-to-stories" onClick={() => setArticle(null)}>{isArabic ? "كل الأخبار" : "All stories"}</button>}</div>}
        {newsroom && !article && <div className="public-newsroom-filters">
          <form className="public-search-form" onSubmit={submitSearch}>
            <label className="sr-only" htmlFor="public-story-search">{isArabic ? "ابحث في الأخبار" : "Search stories"}</label>
            <input id="public-story-search" value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder={isArabic ? "ابحث في الأخبار…" : "Search stories…"} maxLength={120} />
            <button type="submit">{isArabic ? "بحث" : "Search"}</button>
          </form>
          <div className="public-category-list" aria-label={isArabic ? "تصنيفات الأخبار" : "Story categories"}>
            <button className={!category ? "active" : ""} onClick={() => setCategory("")}>{isArabic ? "الكل" : "All"}</button>
            {categories.map((item) => <button className={category === item.slug ? "active" : ""} key={item.id} onClick={() => setCategory(category === item.slug ? "" : item.slug)} title={item.description}>{item.name}</button>)}
          </div>
        </div>}
        {loading && <p className="newsroom-state" role="status">{isArabic ? "جارٍ التحميل…" : "Loading…"}</p>}
        {error && <p className="newsroom-error" role="alert">{error}</p>}
        {article && <article className="public-article"><p className="public-eyebrow">{article.publishedAt ? new Date(article.publishedAt).toLocaleDateString(isArabic ? "ar" : "en", { dateStyle: "long" }) : ""}</p><h2>{article.title}</h2><p className="public-article-summary">{article.summary}</p><div className="public-article-body">{article.body}</div></article>}
        {!article && newsroom && !loading && items.length === 0 && <p className="newsroom-state">{isArabic ? "لا توجد مقالات منشورة تطابق بحثك." : "No published stories match your search."}</p>}
        {!article && <div className="public-story-grid">{items.map((item, index) => <article className="public-story-card" key={item.id}><span className="public-story-number">{String(index + 1).padStart(2, "0")}</span><p className="public-story-date">{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString(isArabic ? "ar" : "en", { dateStyle: "medium" }) : ""}</p><h3>{item.title}</h3><p>{item.summary}</p><a className="public-story-read" href={`${basePath}/newsroom/${encodeURIComponent(organizationSlug.trim())}/${encodeURIComponent(item.slug)}/${locale}/`}>{isArabic ? "اقرأ القصة" : "Read story"} ↗</a></article>)}</div>}
      </section>
      <footer className="public-newsroom-footer"><span>OPEN NEWSROOM</span><span>{isArabic ? "نشر مستقل. معايير مفتوحة." : "Independent publishing. Open standards."}</span></footer>
    </main>
  );
}
