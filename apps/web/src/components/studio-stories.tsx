"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FilePlus2, RefreshCw, Search } from "lucide-react";
import { useStudioSession } from "@/components/studio-auth-gate";
import { useLocale } from "@/components/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { articleStatusLabel, articleStatuses, createArticleSlug, type ArticleStatus } from "@/lib/article-list-utils";

type Article = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  locale: "ar" | "en";
  status: ArticleStatus;
  updatedAt: string;
  publishedAt: string | null;
};
type ArticleListResponse = { articles: Article[] };

const statusTone = (status: ArticleStatus) => status === "published" ? "success" as const
  : status === "in_review" || status === "scheduled" ? "warning" as const : "secondary" as const;

export function StudioStories({ initialCreateOpen = false }: { initialCreateOpen?: boolean }) {
  const { organizationId } = useStudioSession();
  const { locale: uiLocale } = useLocale();
  const ar = uiLocale === "ar";
  const copy = ar ? {
    kicker: "مساحة التحرير", title: "القصص", description: "إدارة المسودات والمراجعات والمحتوى المنشور.", newStory: "قصة جديدة", storyTitle: "عنوان القصة", enterHeadline: "أدخل عنواناً رئيسياً", language: "اللغة", createDraft: "إنشاء مسودة", creating: "جارٍ إنشاء المسودة…", cancel: "إلغاء", all: "الكل", search: "ابحث في القصص…", filter: "تصفية القصص حسب الحالة", allStories: "كل القصص", story: "قصة", stories: "قصص", refresh: "تحديث", loading: "جارٍ تحميل القصص…", loadError: "تعذّر تحميل القصص", tryAgain: "إعادة المحاولة", noMatch: "لا توجد قصص مطابقة", firstTitle: "غرفة الأخبار جاهزة لقصتها الأولى", trySearch: "جرّب عبارة بحث أخرى أو امسح البحث.", firstHint: "أنشئ مسودة لبدء سير العمل التحريري.", firstAction: "أنشئ قصتك الأولى", showing: "تعرض أحدث المقالات لغرفة الأخبار النشطة. افتح أي قصة لتحرير مسودتها ومراجعة سجل الإصدارات.", invalidTitle: "أدخل عنواناً يحتوي على أحرف أو أرقام.", createError: "تعذّر إنشاء هذه القصة", storyColumn: "القصة", status: "الحالة", lastUpdated: "آخر تحديث", updatedOne: "قصة واحدة", updatedMany: "قصص"
  } : {
    kicker: "EDITORIAL WORKSPACE", title: "Stories", description: "Manage drafts, reviews and published newsroom content.", newStory: "New story", storyTitle: "Story title", enterHeadline: "Enter a headline", language: "Language", createDraft: "Create draft", creating: "Creating draft…", cancel: "Cancel", all: "All", search: "Search stories…", filter: "Filter stories by status", allStories: "All stories", story: "story", stories: "stories", refresh: "Refresh", loading: "Loading stories…", loadError: "Couldn’t load stories", tryAgain: "Try again", noMatch: "No matching stories", firstTitle: "Your newsroom is ready for its first story", trySearch: "Try another search term or clear your search.", firstHint: "Create a draft to begin your editorial workflow.", firstAction: "Create your first story", showing: "Showing the latest articles for the active newsroom. Open any story to edit its draft and inspect revision history.", invalidTitle: "Enter a title containing letters or numbers.", createError: "Unable to create this story", storyColumn: "Story", status: "Status", lastUpdated: "Last updated", updatedOne: "story", updatedMany: "stories"
  };
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>([]);
  const [status, setStatus] = useState<ArticleStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(initialCreateOpen);
  const [title, setTitle] = useState("");
  const [locale, setLocale] = useState<"en" | "ar">(uiLocale);
  const [createError, setCreateError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadArticles = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setError("");
    try {
      const query = status === "all" ? "" : `?status=${encodeURIComponent(status)}`;
      const result = await apiRequest<ArticleListResponse>(`/organizations/${encodeURIComponent(organizationId)}/articles${query}`);
      setArticles(result.articles);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.loadError);
    } finally {
      setLoading(false);
    }
  }, [organizationId, status, uiLocale]);

  useEffect(() => { void loadArticles(); }, [loadArticles]);

  const visibleArticles = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return articles;
    return articles.filter((article) => `${article.title} ${article.summary} ${article.slug}`.toLocaleLowerCase().includes(term));
  }, [articles, search]);

  async function createStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const slug = createArticleSlug(title);
    if (!title.trim() || !slug) {
      setCreateError(copy.invalidTitle);
      return;
    }
    setSubmitting(true);
    setCreateError("");
    try {
      const result = await apiRequest<{ article: Article }>(`/organizations/${encodeURIComponent(organizationId)}/articles`, {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), slug, locale, summary: "", body: "" }),
      });
      setTitle("");
      setCreating(false);
      router.push(`/studio/stories/editor?articleId=${encodeURIComponent(result.article.id)}`);
    } catch (cause) {
      setCreateError(cause instanceof Error ? cause.message : copy.createError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="studio-content stories-page" dir={ar ? "rtl" : "ltr"} lang={uiLocale}>
      <div className="page-heading stories-heading">
        <div><p className="studio-kicker">{copy.kicker}</p><h1>{copy.title}</h1><p>{copy.description}</p></div>
        <Button onClick={() => { setCreating((value) => !value); setCreateError(""); }} disabled={submitting}><FilePlus2 size={15} />{copy.newStory}</Button>
      </div>

      {creating && <Card className="story-create-card"><CardContent>
        <form onSubmit={createStory} className="story-create-form">
          <div><label htmlFor="story-title">{copy.storyTitle}</label><Input id="story-title" dir="auto" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={copy.enterHeadline} maxLength={180} required autoFocus disabled={submitting} /></div>
          <div><label htmlFor="story-locale">{copy.language}</label><select id="story-locale" value={locale} onChange={(event) => setLocale(event.target.value as "en" | "ar")} disabled={submitting}><option value="en">English</option><option value="ar">العربية</option></select></div>
          {createError && <p className="story-inline-error" role="alert">{createError}</p>}
          <div className="story-form-actions"><Button type="submit" disabled={submitting || !title.trim()}>{submitting ? copy.creating : copy.createDraft}</Button><Button type="button" variant="ghost" onClick={() => setCreating(false)} disabled={submitting}>{copy.cancel}</Button></div>
        </form>
      </CardContent></Card>}

      <div className="stories-toolbar">
        <div className="stories-filters" role="group" aria-label={copy.filter}>
          <button className={status === "all" ? "selected" : ""} onClick={() => setStatus("all")}>{copy.all}</button>
          {articleStatuses.map((value) => <button key={value} className={status === value ? "selected" : ""} onClick={() => setStatus(value)}>{articleStatusLabel(value, uiLocale)}</button>)}
        </div>
        <label className="stories-search"><Search size={15} /><Input dir="auto" aria-label={copy.search} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.search} /></label>
      </div>

      <Card className="stories-list-card">
        <div className="stories-list-header"><strong>{status === "all" ? copy.allStories : articleStatusLabel(status, uiLocale)}</strong><span>{visibleArticles.length} {visibleArticles.length === 1 ? copy.updatedOne : copy.updatedMany}</span><Button variant="ghost" size="sm" onClick={() => void loadArticles()} disabled={loading}><RefreshCw size={14} />{copy.refresh}</Button></div>
        {loading ? <div className="stories-state" aria-live="polite">{copy.loading}</div>
          : error ? <div className="stories-state" role="alert"><strong>{copy.loadError}</strong><p>{error}</p><Button variant="outline" onClick={() => void loadArticles()}>{copy.tryAgain}</Button></div>
          : visibleArticles.length === 0 ? <div className="stories-state"><span className="stories-empty-icon"><FilePlus2 size={20} /></span><strong>{search ? copy.noMatch : copy.firstTitle}</strong><p>{search ? copy.trySearch : copy.firstHint}</p>{!search && <Button onClick={() => setCreating(true)}><FilePlus2 size={14} />{copy.firstAction}</Button>}</div>
          : <div className="stories-table-wrap"><table className="stories-table"><thead><tr><th>{copy.storyColumn}</th><th>{copy.status}</th><th>{copy.language}</th><th>{copy.lastUpdated}</th></tr></thead><tbody>
            {visibleArticles.map((article) => <tr key={article.id}><td><strong><Link href={`/studio/stories/editor?articleId=${encodeURIComponent(article.id)}`}>{article.title}</Link></strong><small>{article.summary || `/${article.slug}`}</small></td><td><Badge variant={statusTone(article.status)}>{articleStatusLabel(article.status, uiLocale)}</Badge></td><td>{article.locale.toUpperCase()}</td><td>{new Intl.DateTimeFormat(article.locale === "ar" ? "ar-YE" : "en", { dateStyle: "medium" }).format(new Date(article.updatedAt))}</td></tr>)}
          </tbody></table></div>}
      </Card>
      <p className="stories-footnote">{copy.showing}</p>
    </div>
  );
}
