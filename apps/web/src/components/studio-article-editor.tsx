"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { Archive, ArrowLeft, Check, Clock3, Globe2, RefreshCw, Save, Send, Undo2 } from "lucide-react";
import { useStudioSession } from "@/components/studio-auth-gate";
import { useLocale } from "@/components/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { type ArticleStatus } from "@/lib/article-list-utils";
import { articleUpdatePayload, isArticleDirty, type ArticleEditorValues } from "@/lib/article-editor-utils";
import { availableArticleWorkflowActions, type ArticleWorkflowAction, type WorkflowRole } from "@/lib/article-workflow-utils";

type Article = ArticleEditorValues & {
  id: string;
  status: ArticleStatus;
  updatedAt: string;
  publishedAt: string | null;
  authorId?: string;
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
type Category = { id: string; name: string; slug: string };
type CategoriesResponse = { categories: Category[] };

const emptyValues: ArticleEditorValues = { title: "", slug: "", summary: "", body: "", locale: "en" };

export function StudioArticleEditor({ articleId }: { articleId: string }) {
  const { organizationId, session } = useStudioSession();
  const organizationRole = (session.organizations.find((organization) => organization.id === organizationId)?.role ?? "viewer") as WorkflowRole;
  const { locale: uiLocale } = useLocale();
  const ar = uiLocale === "ar";
  const copy = ar ? {
    back: "العودة إلى القصص", categories: "التصنيفات", saveCategories: "حفظ التصنيفات", categoriesSaved: "تم حفظ تصنيفات القصة.", kicker: "مساحة التحرير", updated: "آخر تحديث", refresh: "تحديث", content: "محتوى القصة", headline: "العنوان الرئيسي", slug: "معرّف الرابط", summary: "الملخص", body: "نص المقال", placeholder: "اكتب قصتك…", unsaved: "تغييرات غير محفوظة", saved: "كل التغييرات محفوظة", save: "حفظ المسودة", saving: "جارٍ الحفظ…", settings: "إعدادات القصة", language: "اللغة", revisionNote: "تُحفظ التغييرات كإصدار جديد غير قابل للتعديل.", history: "سجل الإصدارات", noRevisions: "لا توجد إصدارات مسجلة.", loading: "جارٍ تحميل المقال…", openError: "تعذّر فتح هذا المقال", tryAgain: "إعادة المحاولة", locked: "هذه القصة {status}. التعديل متاح للمسودات فقط.", savedNotice: "تم حفظ المسودة وتسجيل إصدار جديد.", saveError: "تعذّر حفظ هذه المسودة", missing: "لم يتم اختيار قصة", missingHint: "افتح قصة من قائمة القصص لتحريرها.", editorOpening: "جارٍ فتح المحرر…", version: "الإصدار", workflowTitle: "إجراءات سير العمل", saveBeforeWorkflow: "احفظ التغييرات قبل تنفيذ إجراء تحريري.", workflowBusy: "جارٍ التنفيذ…", workflowSuccess: { "submit-review": "تم إرسال القصة للمراجعة.", approve: "تم اعتماد القصة.", "request-changes": "أُعيدت القصة إلى المسودات.", publish: "تم نشر القصة.", archive: "تمت أرشفة القصة." }, workflowLabels: { "submit-review": "إرسال للمراجعة", approve: "اعتماد القصة", "request-changes": "طلب تعديلات", publish: "نشر القصة", archive: "أرشفة القصة" }, state: { draft: "مسودة", in_review: "قيد المراجعة", approved: "معتمد", scheduled: "مجدول", published: "منشور", archived: "مؤرشف" }
  } : {
    back: "Back to stories", categories: "Categories", saveCategories: "Save categories", categoriesSaved: "Story categories saved.", kicker: "EDITORIAL WORKSPACE", updated: "Updated", refresh: "Refresh", content: "Story content", headline: "Headline", slug: "URL slug", summary: "Summary", body: "Article body", placeholder: "Write your story…", unsaved: "Unsaved changes", saved: "All changes saved", save: "Save draft", saving: "Saving…", settings: "Story settings", language: "Language", revisionNote: "Changes are saved as a new immutable revision.", history: "Revision history", noRevisions: "No revisions recorded.", loading: "Loading article…", openError: "Unable to open this article", tryAgain: "Try again", locked: "This story is {status}. Editing is currently available for drafts only.", savedNotice: "Draft saved. A new revision was recorded.", saveError: "Unable to save this draft", missing: "No story selected", missingHint: "Open a story from the Stories list to edit it.", editorOpening: "Opening editor…", version: "Version", workflowTitle: "Editorial workflow", saveBeforeWorkflow: "Save your changes before taking an editorial action.", workflowBusy: "Working…", workflowSuccess: { "submit-review": "Story submitted for editorial review.", approve: "Story approved.", "request-changes": "Story returned to drafts.", publish: "Story published.", archive: "Story archived." }, workflowLabels: { "submit-review": "Submit for review", approve: "Approve story", "request-changes": "Request changes", publish: "Publish story", archive: "Archive story" }, state: { draft: "Draft", in_review: "In review", approved: "Approved", scheduled: "Scheduled", published: "Published", archived: "Archived" }
  };
  const formatStatus = (status: ArticleStatus) => copy.state[status];
  const formatDate = (value: string) => new Intl.DateTimeFormat(uiLocale === "ar" ? "ar-YE" : "en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
  const [article, setArticle] = useState<Article | null>(null);
  const [values, setValues] = useState<ArticleEditorValues>(emptyValues);
  const [savedValues, setSavedValues] = useState<ArticleEditorValues>(emptyValues);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [savingCategories, setSavingCategories] = useState(false);
  const canManageTaxonomy = ["owner", "admin", "editor"].includes(organizationRole);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [workflowAction, setWorkflowAction] = useState<ArticleWorkflowAction | null>(null);

  const basePath = useMemo(() => `/organizations/${encodeURIComponent(organizationId)}/articles/${encodeURIComponent(articleId)}`, [organizationId, articleId]);
  const dirty = isArticleDirty(values, savedValues);
  const editable = article?.status === "draft";
  const workflowActions = article ? availableArticleWorkflowActions(article.status, organizationRole, session.user.id, article.authorId ?? "") : [];

  const load = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setError("");
    try {
      const [detail, history, taxonomy, assignments] = await Promise.all([
        apiRequest<ArticleResponse>(basePath),
        apiRequest<RevisionsResponse>(`${basePath}/revisions`),
        apiRequest<CategoriesResponse>(`/organizations/${encodeURIComponent(organizationId)}/categories`),
        apiRequest<CategoriesResponse>(`${basePath}/categories`),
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
      setRevisions(history.revisions);\n      setCategories(taxonomy.categories);\n      setSelectedCategoryIds(assignments.categories.map((category) => category.id));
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
      setNotice(copy.savedNotice);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (uiLocale === "ar" ? "تعذّر حفظ هذه المسودة" : "Unable to save this draft"));
    } finally {
      setSaving(false);
    }
  }


  async function saveCategories() {
    if (!article || !canManageTaxonomy || savingCategories) return;
    setSavingCategories(true); setError(""); setNotice("");
    try {
      await apiRequest(`${basePath}/categories`, {
        method: "PUT",
        body: JSON.stringify({ categoryIds: selectedCategoryIds }),
      });
      setNotice(copy.categoriesSaved);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.saveError);
    } finally {
      setSavingCategories(false);
    }
  }

  async function runWorkflowAction(action: ArticleWorkflowAction) {
    if (!article || dirty || saving || workflowAction) return;
    const path = action === "submit-review" ? "submit-review"
      : action === "approve" || action === "request-changes" ? "review"
      : action;
    const body = action === "approve" || action === "request-changes"
      ? JSON.stringify({ decision: action === "approve" ? "approve" : "request_changes" })
      : undefined;
    setWorkflowAction(action);
    setError("");
    setNotice("");
    try {
      const result = await apiRequest<ArticleResponse>(`${basePath}/${path}`, {
        method: "POST",
        ...(body ? { body } : {}),
      });
      setArticle(result.article);
      setNotice(copy.workflowSuccess[action]);
      try {
        const history = await apiRequest<RevisionsResponse>(`${basePath}/revisions`);
        setRevisions(history.revisions);
      } catch {
        // The transition is already committed; keep the updated article visible.
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.saveError);
    } finally {
      setWorkflowAction(null);
    }
  }

  if (loading) return <div className="studio-content article-editor-state" aria-live="polite" dir={ar ? "rtl" : "ltr"}>{copy.loading}</div>;
  if (error && !article) return <div className="studio-content article-editor-state" role="alert"><strong>{copy.openError}</strong><p>{error}</p><Button onClick={() => void load()}>{copy.tryAgain}</Button></div>;
  if (!article) return null;

  return (
    <div className="studio-content article-editor-page" dir={ar ? "rtl" : "ltr"} lang={uiLocale}>
      <div className="article-editor-heading">
        <div>
          <Link className="article-back-link" href="/studio/stories"><ArrowLeft size={14} />{copy.back}</Link>
          <p className="studio-kicker">{copy.kicker}</p>
          <h1 dir="auto">{article.title}</h1>
          <div className="article-editor-meta"><Badge variant={article.status === "published" ? "success" : "secondary"}>{formatStatus(article.status)}</Badge><span>{copy.updated} {formatDate(article.updatedAt)}</span></div>
        </div>
        <Button onClick={() => void load()} variant="outline" size="sm" disabled={loading}><RefreshCw size={14} />{copy.refresh}</Button>
      </div>

      {error && <p className="article-editor-alert" role="alert">{error}</p>}
      {notice && <p className="article-editor-notice" role="status">{notice}</p>}
      {!editable && <p className="article-editor-lock" role="status">{copy.locked.replace("{status}", formatStatus(article.status).toLocaleLowerCase())}</p>}


      {workflowActions.length > 0 && (
        <Card className="article-workflow-card">
          <CardHeader><CardTitle>{copy.workflowTitle}</CardTitle></CardHeader>
          <CardContent>
            <div className="article-workflow-actions">
              {workflowActions.map((action) => {
                const Icon = action === "submit-review" ? Send
                  : action === "approve" ? Check
                  : action === "request-changes" ? Undo2
                  : action === "publish" ? Globe2 : Archive;
                return (
                  <Button
                    key={action}
                    type="button"
                    variant={action === "publish" ? "default" : action === "archive" ? "destructive" : "outline"}
                    onClick={() => void runWorkflowAction(action)}
                    disabled={!!workflowAction || saving || dirty}
                  >
                    <Icon size={14} />
                    {workflowAction === action ? copy.workflowBusy : copy.workflowLabels[action]}
                  </Button>
                );
              })}
            </div>
            {dirty && <p className="article-workflow-hint">{copy.saveBeforeWorkflow}</p>}
          </CardContent>
        </Card>
      )}

      <div className="article-editor-layout">
        <Card className="article-editor-card">
          <CardHeader><CardTitle>{copy.content}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={save} className="article-editor-form">
              <label htmlFor="article-title">{copy.headline}</label>
              <Input id="article-title" dir="auto" value={values.title} onChange={(event) => updateTitle(event.target.value)} maxLength={180} required disabled={!editable} />
              <label htmlFor="article-slug">{copy.slug}</label>
              <Input id="article-slug" value={values.slug} onChange={(event) => update("slug", event.target.value)} maxLength={180} required disabled={!editable} dir="auto" />
              <label htmlFor="article-summary">{copy.summary}</label>
              <textarea id="article-summary" dir="auto" className="article-editor-textarea article-summary-field" value={values.summary} onChange={(event) => update("summary", event.target.value)} maxLength={300} disabled={!editable} />
              <label htmlFor="article-body">{copy.body}</label>
              <textarea id="article-body" className="article-editor-textarea article-body-field" value={values.body} onChange={(event) => update("body", event.target.value)} maxLength={200000} disabled={!editable} dir="auto" placeholder={copy.placeholder} />
              <div className="article-editor-form-footer">
                <span>{dirty ? copy.unsaved : copy.saved}</span>
                <Button type="submit" disabled={!dirty || saving || !editable}><Save size={14} />{saving ? copy.saving : copy.save}</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <aside className="article-editor-aside">
          {canManageTaxonomy && <Card>
            <CardHeader><CardTitle>{copy.categories}</CardTitle></CardHeader>
            <CardContent className="article-settings">
              <label htmlFor="article-categories">{copy.categories}</label>
              <select id="article-categories" multiple value={selectedCategoryIds}
                onChange={(event) => setSelectedCategoryIds(Array.from(event.target.selectedOptions, (option) => option.value))}
                disabled={!editable || savingCategories} className="article-category-select">
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              <Button type="button" size="sm" onClick={() => void saveCategories()} disabled={!editable || savingCategories}>
                {savingCategories ? (ar ? "جارٍ الحفظ…" : "Saving…") : copy.saveCategories}
              </Button>
            </CardContent>
          </Card>}
          <Card>
            <CardHeader><CardTitle>{copy.settings}</CardTitle></CardHeader>
            <CardContent className="article-settings">
              <label htmlFor="article-locale">{copy.language}</label>
              <select id="article-locale" value={values.locale} onChange={(event) => update("locale", event.target.value as "en" | "ar")} disabled={!editable}><option value="en">English</option><option value="ar">العربية</option></select>
              <p>{copy.revisionNote}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle><span className="article-history-title"><Clock3 size={15} />{copy.history}</span></CardTitle></CardHeader>
            <CardContent>
              {revisions.length === 0 ? <p className="article-history-empty">{copy.noRevisions}</p> : <ol className="article-history-list">
                {revisions.map((revision) => <li key={revision.id}><strong>{copy.version} {revision.version}</strong><Badge variant="secondary">{formatStatus(revision.status)}</Badge><span>{revision.title}</span><small>{formatDate(revision.createdAt)}</small></li>)}
              </ol>}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export function StudioArticleEditorRoute() {
  const { locale } = useLocale();
  const routeCopy = locale === "ar" ? { missing: "لم يتم اختيار قصة", missingHint: "افتح قصة من قائمة القصص لتحريرها.", back: "العودة إلى القصص", opening: "جارٍ فتح المحرر…" } : { missing: "No story selected", missingHint: "Open a story from the Stories list to edit it.", back: "Back to stories", opening: "Opening editor…" };
  const [articleId, setArticleId] = useState("");
  const [missingId, setMissingId] = useState(false);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("articleId");
    if (id) setArticleId(id);
    else setMissingId(true);
  }, []);

  if (missingId) return <div className="studio-content article-editor-state" role="alert" dir={locale === "ar" ? "rtl" : "ltr"}><strong>{routeCopy.missing}</strong><p>{routeCopy.missingHint}</p><Button asChild variant="outline"><Link href="/studio/stories">{routeCopy.back}</Link></Button></div>;
  if (!articleId) return <div className="studio-content article-editor-state" aria-live="polite" dir={locale === "ar" ? "rtl" : "ltr"}>{routeCopy.opening}</div>;
  return <StudioArticleEditor articleId={articleId} />;
}
