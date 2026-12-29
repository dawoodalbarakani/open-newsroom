"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FilePlus2, RefreshCw, Search } from "lucide-react";
import { useStudioSession } from "@/components/studio-auth-gate";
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
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>([]);
  const [status, setStatus] = useState<ArticleStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(initialCreateOpen);
  const [title, setTitle] = useState("");
  const [locale, setLocale] = useState<"en" | "ar">("en");
  const [createError, setCreateError] = useState("");

  const loadArticles = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setError("");
    try {
      const query = status === "all" ? "" : `?status=${encodeURIComponent(status)}`;
      const result = await apiRequest<ArticleListResponse>(`/organizations/${encodeURIComponent(organizationId)}/articles${query}`);
      setArticles(result.articles);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load stories");
    } finally {
      setLoading(false);
    }
  }, [organizationId, status]);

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
      setCreateError("Enter a title containing letters or numbers.");
      return;
    }
    setCreating(true);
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
      setCreateError(cause instanceof Error ? cause.message : "Unable to create this story");
      setCreating(false);
    }
  }

  return (
    <div className="studio-content stories-page">
      <div className="page-heading stories-heading">
        <div><p className="studio-kicker">EDITORIAL WORKSPACE</p><h1>Stories</h1><p>Manage drafts, reviews and published newsroom content.</p></div>
        <Button onClick={() => { setCreating((value) => !value); setCreateError(""); }}><FilePlus2 size={15} />New story</Button>
      </div>

      {creating && <Card className="story-create-card"><CardContent>
        <form onSubmit={createStory} className="story-create-form">
          <div><label htmlFor="story-title">Story title</label><Input id="story-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Enter a headline" maxLength={180} required autoFocus /></div>
          <div><label htmlFor="story-locale">Language</label><select id="story-locale" value={locale} onChange={(event) => setLocale(event.target.value as "en" | "ar")}><option value="en">English</option><option value="ar">العربية</option></select></div>
          {createError && <p className="story-inline-error" role="alert">{createError}</p>}
          <div className="story-form-actions"><Button type="submit" disabled={creating && !title.trim()}>Create draft</Button><Button type="button" variant="ghost" onClick={() => setCreating(false)}>Cancel</Button></div>
        </form>
      </CardContent></Card>}

      <div className="stories-toolbar">
        <div className="stories-filters" role="group" aria-label="Filter stories by status">
          <button className={status === "all" ? "selected" : ""} onClick={() => setStatus("all")}>All</button>
          {articleStatuses.map((value) => <button key={value} className={status === value ? "selected" : ""} onClick={() => setStatus(value)}>{articleStatusLabel(value)}</button>)}
        </div>
        <label className="stories-search"><Search size={15} /><Input aria-label="Search stories" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search stories…" /></label>
      </div>

      <Card className="stories-list-card">
        <div className="stories-list-header"><strong>{status === "all" ? "All stories" : articleStatusLabel(status)}</strong><span>{visibleArticles.length} {visibleArticles.length === 1 ? "story" : "stories"}</span><Button variant="ghost" size="sm" onClick={() => void loadArticles()} disabled={loading}><RefreshCw size={14} />Refresh</Button></div>
        {loading ? <div className="stories-state" aria-live="polite">Loading stories…</div>
          : error ? <div className="stories-state" role="alert"><strong>Couldn’t load stories</strong><p>{error}</p><Button variant="outline" onClick={() => void loadArticles()}>Try again</Button></div>
          : visibleArticles.length === 0 ? <div className="stories-state"><span className="stories-empty-icon"><FilePlus2 size={20} /></span><strong>{search ? "No matching stories" : "Your newsroom is ready for its first story"}</strong><p>{search ? "Try another search term or clear your search." : "Create a draft to begin your editorial workflow."}</p>{!search && <Button onClick={() => setCreating(true)}><FilePlus2 size={14} />Create your first story</Button>}</div>
          : <div className="stories-table-wrap"><table className="stories-table"><thead><tr><th>Story</th><th>Status</th><th>Language</th><th>Last updated</th></tr></thead><tbody>
            {visibleArticles.map((article) => <tr key={article.id}><td><strong><Link href={`/studio/stories/editor?articleId=${encodeURIComponent(article.id)}`}>{article.title}</Link></strong><small>{article.summary || `/${article.slug}`}</small></td><td><Badge variant={statusTone(article.status)}>{articleStatusLabel(article.status)}</Badge></td><td>{article.locale.toUpperCase()}</td><td>{new Intl.DateTimeFormat(article.locale === "ar" ? "ar" : "en", { dateStyle: "medium" }).format(new Date(article.updatedAt))}</td></tr>)}
          </tbody></table></div>}
      </Card>
      <p className="stories-footnote">Showing the latest articles for the active newsroom. Open any story to edit its draft and inspect revision history.</p>
    </div>
  );
}
