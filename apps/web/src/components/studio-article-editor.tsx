"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Clock3, Save, RefreshCw } from "lucide-react";
import { useStudioSession } from "@/components/studio-auth-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { articleStatusLabel, type ArticleStatus } from "@/lib/article-list-utils";
import { articleUpdatePayload, isArticleDirty, type ArticleEditorValues } from "@/lib/article-editor-utils";

type Article = ArticleEditorValues & {
  id: string;
  status: ArticleStatus;
  updatedAt: string;
  publishedAt: string | null;
};
type Revision = {
  id: string;
  version: number;
  title: string;
  summary: string;
  status: ArticleStatus;
  createdAt: string;
};
type ArticleResponse = { article: Article };
type RevisionsResponse = { revisions: Revision[] };

const emptyValues: ArticleEditorValues = { title: "", slug: "", summary: "", body: "", locale: "en" };

export function StudioArticleEditor({ articleId }: { articleId: string }) {
  const { organizationId } = useStudioSession();
  const [article, setArticle] = useState<Article | null>(null);
  const [values, setValues] = useState<ArticleEditorValues>(emptyValues);
  const [savedValues, setSavedValues] = useState<ArticleEditorValues>(emptyValues);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const basePath = useMemo(() => `/organizations/${encodeURIComponent(organizationId)}/articles/${encodeURIComponent(articleId)}`, [organizationId, articleId]);
  const dirty = isArticleDirty(values, savedValues);
  const editable = article?.status === "draft";

  const load = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setError("");
    try {
      const [detail, history] = await Promise.all([
        apiRequest<ArticleResponse>(basePath),
        apiRequest<RevisionsResponse>(`${basePath}/revisions`),
      ]);
      const nextValues: ArticleEditorValues = {
        title: detail.article.title,
        slug: detail.article.slug,
        summary: detail.article.summary,
        body: detail.article.body,
        locale: detail.article.locale,
      };
      setArticle(detail.article);
      setValues(nextValues);
      setSavedValues(nextValues);
      setRevisions(history.revisions);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load this article");
    } finally {
      setLoading(false);
    }
  }, [organizationId, basePath]);

  useEffect(() => { void load(); }, [load]);

  function update<K extends keyof ArticleEditorValues>(key: K, value: ArticleEditorValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setNotice("");
  }

  function updateTitle(value: string) {
    setValues((current) => ({
      ...current,
      title: value,
      slug: current.slug === "" || current.slug === savedValues.slug
        ? value.normalize("NFKC").trim().toLocaleLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/gu, "-").replace(/^-+|-+$/g, "")
        : current.slug,
    }));
    setNotice("");
  }

  async function save(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!article || !dirty || !editable) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await apiRequest<ArticleResponse>(basePath, {
        method: "PATCH",
        body: JSON.stringify(articleUpdatePayload(values)),
      });
      const nextValues: ArticleEditorValues = {
        title: result.article.title,
        slug: result.article.slug,
        summary: result.article.summary,
        body: result.article.body,
        locale: result.article.locale,
      };
      setArticle(result.article);
      setValues(nextValues);
      setSavedValues(nextValues);
      const history = await apiRequest<RevisionsResponse>(`${basePath}/revisions`);
      setRevisions(history.revisions);
      setNotice("Draft saved. A new revision was recorded.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save this draft");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="studio-content article-editor-state" aria-live="polite">Loading article…</div>;
  if (error && !article) return <div className="studio-content article-editor-state" role="alert"><strong>Unable to open this article</strong><p>{error}</p><Button onClick={() => void load()}>Try again</Button></div>;
  if (!article) return null;

  return (
    <div className="studio-content article-editor-page">
      <div className="article-editor-heading">
        <div>
          <Link className="article-back-link" href="/studio/stories"><ArrowLeft size={14} />Back to stories</Link>
          <p className="studio-kicker">EDITORIAL WORKSPACE</p>
          <h1>{article.title}</h1>
          <div className="article-editor-meta"><Badge variant={article.status === "published" ? "success" : "secondary"}>{articleStatusLabel(article.status)}</Badge><span>Updated {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(article.updatedAt))}</span></div>
        </div>
        <Button onClick={() => void load()} variant="outline" size="sm" disabled={loading}><RefreshCw size={14} />Refresh</Button>
      </div>

      {error && <p className="article-editor-alert" role="alert">{error}</p>}
      {notice && <p className="article-editor-notice" role="status">{notice}</p>}
      {!editable && <p className="article-editor-lock" role="status">This story is {articleStatusLabel(article.status).toLocaleLowerCase()}. Editing is currently available for drafts only.</p>}

      <div className="article-editor-layout">
        <Card className="article-editor-card">
          <CardHeader><CardTitle>Story content</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={save} className="article-editor-form">
              <label htmlFor="article-title">Headline</label>
              <Input id="article-title" dir="auto" value={values.title} onChange={(event) => updateTitle(event.target.value)} maxLength={180} required disabled={!editable} />
              <label htmlFor="article-slug">URL slug</label>
              <Input id="article-slug" value={values.slug} onChange={(event) => update("slug", event.target.value)} maxLength={180} required disabled={!editable} dir="auto" />
              <label htmlFor="article-summary">Summary</label>
              <textarea id="article-summary" dir="auto" className="article-editor-textarea article-summary-field" value={values.summary} onChange={(event) => update("summary", event.target.value)} maxLength={300} disabled={!editable} />
              <label htmlFor="article-body">Article body</label>
              <textarea id="article-body" className="article-editor-textarea article-body-field" value={values.body} onChange={(event) => update("body", event.target.value)} maxLength={200000} disabled={!editable} dir="auto" placeholder="Write your story…" />
              <div className="article-editor-form-footer">
                <span>{dirty ? "Unsaved changes" : "All changes saved"}</span>
                <Button type="submit" disabled={!dirty || saving || !editable}><Save size={14} />{saving ? "Saving…" : "Save draft"}</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <aside className="article-editor-aside">
          <Card>
            <CardHeader><CardTitle>Story settings</CardTitle></CardHeader>
            <CardContent className="article-settings">
              <label htmlFor="article-locale">Language</label>
              <select id="article-locale" value={values.locale} onChange={(event) => update("locale", event.target.value as "en" | "ar")} disabled={!editable}><option value="en">English</option><option value="ar">العربية</option></select>
              <p>Changes are saved as a new immutable revision.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle><span className="article-history-title"><Clock3 size={15} />Revision history</span></CardTitle></CardHeader>
            <CardContent>
              {revisions.length === 0 ? <p className="article-history-empty">No revisions recorded.</p> : <ol className="article-history-list">
                {revisions.map((revision) => <li key={revision.id}><strong>Version {revision.version}</strong><Badge variant="secondary">{articleStatusLabel(revision.status)}</Badge><span>{revision.title}</span><small>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(revision.createdAt))}</small></li>)}
              </ol>}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export function StudioArticleEditorRoute() {
  const [articleId, setArticleId] = useState("");
  const [missingId, setMissingId] = useState(false);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("articleId");
    if (id) setArticleId(id);
    else setMissingId(true);
  }, []);

  if (missingId) return <div className="studio-content article-editor-state" role="alert"><strong>No story selected</strong><p>Open a story from the Stories list to edit it.</p><Button asChild variant="outline"><Link href="/studio/stories">Back to stories</Link></Button></div>;
  if (!articleId) return <div className="studio-content article-editor-state" aria-live="polite">Opening editor…</div>;
  return <StudioArticleEditor articleId={articleId} />;
}
