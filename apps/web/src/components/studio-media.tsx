"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { useStudioSession } from "@/components/studio-auth-gate";
import { StudioNavigation } from "@/components/studio-navigation";
import { StudioTopbar } from "@/components/studio-topbar";
import { useLocale } from "@/components/locale-provider";
import { apiRequest } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ImagePlus, Link2, LoaderCircle, RefreshCw, Trash2, Upload } from "lucide-react";

type MediaArticleLink = { articleId: string; title: string; altText: string; caption: string; position: number };
type MediaAsset = { id: string; filename: string; mimeType: string; byteSize: number; altText: string; createdAt: string; articles: MediaArticleLink[] };
type ArticleOption = { id: string; title: string; status: string };

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read the selected file"));
    reader.onload = () => {
      const value = typeof reader.result === "string" ? reader.result : "";
      const separator = value.indexOf(",");
      if (separator < 0) reject(new Error("Invalid image data"));
      else resolve(value.slice(separator + 1));
    };
    reader.readAsDataURL(file);
  });
}

export function StudioMedia() {
  const { locale, direction } = useLocale();
  const { organizationId, session } = useStudioSession();
  const ar = locale === "ar";
  const copy = ar ? {
    title: "مكتبة الوسائط", description: "ارفع الصور ونظّمها واربطها بمقالات غرفة الأخبار.",
    upload: "رفع صورة", uploading: "جارٍ رفع الصورة…", choose: "اختيار صورة", maxSize: "الحد الأقصى 8 ميغابايت. الصيغ المدعومة: JPEG وPNG وGIF وWebP.",
    library: "الملفات", refresh: "تحديث", loading: "جارٍ تحميل الوسائط…", empty: "لا توجد وسائط بعد. ارفع أول صورة للبدء.",
    preview: "معاينة الصورة", selectAsset: "اختر صورة لمعاينتها", attach: "ربط بمقال", chooseArticle: "اختر المقال", link: "ربط الصورة", linking: "جارٍ الربط…",
    attachments: "المقالات المرتبطة", noAttachments: "هذه الصورة غير مرتبطة بأي مقال.", detach: "إزالة الربط", alt: "النص البديل", caption: "التعليق", bytes: "بايت",
    loadError: "تعذر تحميل مكتبة الوسائط", uploadError: "تعذر رفع الصورة", attachError: "تعذر ربط الصورة بالمقال", detached: "تمت إزالة الربط", uploaded: "تم رفع الصورة", attached: "تم ربط الصورة بالمقال",
    invalidType: "اختر صورة JPEG أو PNG أو GIF أو WebP.", tooLarge: "حجم الصورة يتجاوز 8 ميغابايت.", permission: "لا تملك صلاحية رفع الصور أو ربطها بالمقالات.",
  } : {
    title: "Media library", description: "Upload images, organize newsroom assets and attach them to stories.",
    upload: "Upload image", uploading: "Uploading image…", choose: "Choose image", maxSize: "Maximum 8 MiB. Supported formats: JPEG, PNG, GIF and WebP.",
    library: "Assets", refresh: "Refresh", loading: "Loading media…", empty: "No media yet. Upload your first image to get started.",
    preview: "Image preview", selectAsset: "Select an asset to preview it", attach: "Attach to article", chooseArticle: "Choose an article", link: "Attach image", linking: "Attaching…",
    attachments: "Linked articles", noAttachments: "This image is not attached to an article.", detach: "Detach", alt: "Alt text", caption: "Caption", bytes: "bytes",
    loadError: "Could not load the media library", uploadError: "Could not upload the image", attachError: "Could not attach the image", detached: "Attachment removed", uploaded: "Image uploaded", attached: "Image attached to article",
    invalidType: "Choose a JPEG, PNG, GIF or WebP image.", tooLarge: "The image exceeds 8 MiB.", permission: "You do not have permission to upload or attach images.",
  };
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [articles, setArticles] = useState<ArticleOption[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [preview, setPreview] = useState("");
  const [articleId, setArticleId] = useState("");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const actorRole = session.organizations.find((item) => item.id === organizationId)?.role;
  const canUpload = ["owner", "admin", "editor", "author"].includes(actorRole ?? "");

  const load = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true); setError("");
    try {
      const [mediaResult, articleResult] = await Promise.all([
        apiRequest<{ media: MediaAsset[] }>(`/organizations/${organizationId}/media`),
        apiRequest<{ articles: ArticleOption[] }>(`/organizations/${organizationId}/articles?limit=100`),
      ]);
      setMedia(mediaResult.media);
      setArticles(articleResult.articles);
      setSelectedId((current) => mediaResult.media.some((item) => item.id === current) ? current : mediaResult.media[0]?.id ?? "");
      setArticleId((current) => articleResult.articles.some((item) => item.id === current) ? current : articleResult.articles[0]?.id ?? "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.loadError);
    } finally {
      setLoading(false);
    }
  }, [organizationId, copy.loadError]);

  useEffect(() => { void load(); }, [load]);

  const selected = media.find((item) => item.id === selectedId);

  useEffect(() => {
    let active = true;
    setPreview("");
    if (!selectedId) return () => { active = false; };
    void apiRequest<{ mimeType: string; data: string }>(`/organizations/${organizationId}/media/${selectedId}/content`)
      .then((result) => { if (active) setPreview(`data:${result.mimeType};base64,${result.data}`); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : copy.loadError); });
    return () => { active = false; };
  }, [organizationId, selectedId, copy.loadError]);

  async function uploadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !canUpload || busy) return;
    if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)) { setError(copy.invalidType); return; }
    if (file.size > 8 * 1024 * 1024) { setError(copy.tooLarge); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const data = await readFileAsBase64(file);
      const result = await apiRequest<{ asset: MediaAsset }>(`/organizations/${organizationId}/media`, {
        method: "POST", body: JSON.stringify({ filename: file.name, mimeType: file.type, data, altText: "" }),
      });
      setNotice(copy.uploaded);
      await load();
      setSelectedId(result.asset.id);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.uploadError);
    } finally {
      setBusy(false);
    }
  }

  async function attach() {
    if (!selected || !articleId || busy || !canUpload) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest(`/organizations/${organizationId}/media/${selected.id}/attach`, {
        method: "POST", body: JSON.stringify({ articleId, altText: altText.trim(), caption: caption.trim() }),
      });
      setNotice(copy.attached);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.attachError);
    } finally {
      setBusy(false);
    }
  }

  async function detach(article: MediaArticleLink) {
    if (!selected || busy || !canUpload) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest(`/organizations/${organizationId}/media/${selected.id}/attach/${article.articleId}`, { method: "DELETE" });
      setNotice(copy.detached);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.attachError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="studio-shell" dir={direction}>
      <StudioNavigation activeSection="media" />
      <section className="studio-main">
        <StudioTopbar page="media" />
        <div className="studio-content studio-media-page">
          <div className="studio-media-heading"><div><p className="studio-kicker">{ar ? "الأصول التحريرية" : "EDITORIAL ASSETS"}</p><h1>{copy.title}</h1><p>{copy.description}</p></div>
            {canUpload && <label className="media-upload-control"><input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={uploadFile} disabled={busy} /><span><Upload size={15} />{busy ? copy.uploading : copy.upload}</span></label>}
          </div>
          <p className="media-upload-hint">{copy.maxSize}</p>
          {error && <div className="team-feedback team-feedback-error" role="alert">{error}</div>}
          {notice && <div className="team-feedback team-feedback-success" role="status">{notice}</div>}
          <div className="studio-media-layout">
            <Card className="media-library-card"><CardHeader className="media-card-header"><CardTitle>{copy.library}</CardTitle><Button size="sm" variant="ghost" onClick={() => void load()} disabled={loading || busy}><RefreshCw size={14} className={loading ? "team-refreshing" : ""} />{copy.refresh}</Button></CardHeader>
              <CardContent className="media-library-content">
                {loading ? <div className="team-state"><LoaderCircle size={22} className="team-refreshing" />{copy.loading}</div> : media.length ? <div className="media-assets-list">{media.map((asset) => <button type="button" key={asset.id} className={selectedId === asset.id ? "media-asset media-asset-active" : "media-asset"} onClick={() => setSelectedId(asset.id)}><span className="media-asset-icon"><ImagePlus size={18} /></span><span className="media-asset-meta"><strong>{asset.filename}</strong><small>{(asset.byteSize / 1024).toFixed(0)} KB · {asset.articles.length} {ar ? "مقالات" : "articles"}</small></span><Badge variant="outline">{asset.mimeType.replace("image/", "").toUpperCase()}</Badge></button>)}</div> : <div className="team-state"><ImagePlus size={24} /><strong>{copy.empty}</strong></div>}
              </CardContent>
            </Card>
            <div className="media-detail-column">
              <Card className="media-preview-card"><CardHeader><CardTitle>{copy.preview}</CardTitle></CardHeader><CardContent>{selected && preview ? <img className="media-preview-image" src={preview} alt={selected.altText || selected.filename} /> : <div className="media-preview-empty"><ImagePlus size={26} /><span>{copy.selectAsset}</span></div>}{selected && <div className="media-file-details"><strong>{selected.filename}</strong><small>{selected.mimeType} · {selected.byteSize.toLocaleString(locale === "ar" ? "ar-YE" : "en-US")} {copy.bytes}</small></div>}</CardContent></Card>
              <Card className="media-attach-card"><CardHeader><CardTitle><Link2 size={15} />{copy.attach}</CardTitle></CardHeader><CardContent>
                {canUpload ? <div className="media-attach-form"><label><span>{copy.chooseArticle}</span><select value={articleId} onChange={(event) => setArticleId(event.target.value)}><option value="">{copy.chooseArticle}</option>{articles.map((article) => <option key={article.id} value={article.id}>{article.title}</option>)}</select></label><label><span>{copy.alt}</span><Input value={altText} onChange={(event) => setAltText(event.target.value)} /></label><label><span>{copy.caption}</span><Input value={caption} onChange={(event) => setCaption(event.target.value)} /></label><Button className="media-attach-submit" onClick={() => void attach()} disabled={!selected || !articleId || busy}>{busy ? copy.linking : copy.link}</Button></div> : <p className="team-permission-note">{copy.permission}</p>}
                <div className="media-attachments"><h3>{copy.attachments}</h3>{selected?.articles.length ? selected.articles.map((article) => <div className="media-attachment-row" key={article.articleId}><span><strong>{article.title}</strong><small>{article.caption || article.altText}</small></span>{canUpload && <Button size="sm" variant="ghost" disabled={busy} onClick={() => void detach(article)} aria-label={copy.detach}><Trash2 size={14} /></Button>}</div>) : <p className="media-no-attachments">{copy.noAttachments}</p>}</div>
              </CardContent></Card>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
