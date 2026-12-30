"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, RefreshCw, Tag, Trash2 } from "lucide-react";
import { useStudioSession } from "@/components/studio-auth-gate";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";

type Category = { id: string; name: string; slug: string; description: string };
type CategoryResponse = { categories: Category[] };
type SingleCategoryResponse = { category: Category };

export function StudioCategories() {
  const { organizationId } = useStudioSession();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const t = ar ? {
    title: "التصنيفات", description: "نظّم القصص في موضوعات ليسهل اكتشافها في غرفة الأخبار.",
    name: "اسم التصنيف", slug: "معرّف الرابط", descriptionLabel: "الوصف", save: "حفظ التصنيف",
    create: "إضافة تصنيف", update: "تحديث التصنيف", cancel: "إلغاء", edit: "تعديل", remove: "حذف",
    loading: "جارٍ تحميل التصنيفات…", empty: "لا توجد تصنيفات بعد.", loadError: "تعذّر تحميل التصنيفات",
    saveError: "تعذّر حفظ التصنيف", deleteConfirm: "هل تريد حذف هذا التصنيف؟",
    successCreate: "تم إنشاء التصنيف.", successUpdate: "تم تحديث التصنيف.", successDelete: "تم حذف التصنيف.",
  } : {
    title: "Categories", description: "Organize stories into topics so readers can discover them.",
    name: "Category name", slug: "URL slug", descriptionLabel: "Description", save: "Save category",
    create: "Add category", update: "Update category", cancel: "Cancel", edit: "Edit", remove: "Delete",
    loading: "Loading categories…", empty: "No categories yet.", loadError: "Unable to load categories",
    saveError: "Unable to save category", deleteConfirm: "Delete this category?",
    successCreate: "Category created.", successUpdate: "Category updated.", successDelete: "Category deleted.",
  };
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true); setError("");
    try {
      const result = await apiRequest<CategoryResponse>(`/organizations/${encodeURIComponent(organizationId)}/categories`);
      setItems(result.categories);
    } catch (cause) { setError(cause instanceof Error ? cause.message : t.loadError); }
    finally { setLoading(false); }
  }, [organizationId, t.loadError]);

  useEffect(() => { void load(); }, [load]);

  function reset() { setName(""); setSlug(""); setDescription(""); setEditingId(""); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !slug.trim()) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const path = `/organizations/${encodeURIComponent(organizationId)}/categories`;
      if (editingId) {
        await apiRequest<SingleCategoryResponse>(`${path}/${encodeURIComponent(editingId)}`, { method: "PUT", body: JSON.stringify({ name, slug, description }) });
        setNotice(t.successUpdate);
      } else {
        await apiRequest<SingleCategoryResponse>(path, { method: "POST", body: JSON.stringify({ name, slug, description }) });
        setNotice(t.successCreate);
      }
      reset(); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : t.saveError); }
    finally { setSaving(false); }
  }

  function edit(category: Category) {
    setEditingId(category.id); setName(category.name); setSlug(category.slug); setDescription(category.description); setError(""); setNotice("");
  }

  async function remove(category: Category) {
    if (!window.confirm(t.deleteConfirm)) return;
    setError(""); setNotice("");
    try {
      await apiRequest(`/organizations/${encodeURIComponent(organizationId)}/categories/${encodeURIComponent(category.id)}`, { method: "DELETE" });
      setNotice(t.successDelete); if (editingId === category.id) reset(); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : t.saveError); }
  }

  return (
    <div className="studio-content" dir={ar ? "rtl" : "ltr"} lang={locale}>
      <div className="page-heading">
        <div><p className="studio-kicker">{ar ? "إدارة المحتوى" : "CONTENT MANAGEMENT"}</p><h1>{t.title}</h1><p>{t.description}</p></div>
        <Button onClick={() => { reset(); setNotice(""); setError(""); }}><Plus size={15} />{t.create}</Button>
      </div>
      {error && <p role="alert" className="article-editor-alert">{error}</p>}
      {notice && <p role="status" className="article-editor-notice">{notice}</p>}
      <div className="category-manager-layout">
        <Card>
          <CardHeader><CardTitle>{editingId ? t.update : t.create}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="category-manager-form">
              <label htmlFor="category-name">{t.name}</label>
              <Input id="category-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required />
              <label htmlFor="category-slug">{t.slug}</label>
              <Input id="category-slug" value={slug} onChange={(event) => setSlug(event.target.value)} maxLength={100} required dir="ltr" />
              <label htmlFor="category-description">{t.descriptionLabel}</label>
              <textarea id="category-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={240} rows={3} />
              <div className="category-manager-actions">
                <Button type="submit" disabled={saving || !name.trim() || !slug.trim()}>{saving ? (ar ? "جارٍ الحفظ…" : "Saving…") : t.save}</Button>
                {editingId && <Button type="button" variant="outline" onClick={reset}>{t.cancel}</Button>}
              </div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle><Tag size={16} />{t.title}</CardTitle></CardHeader>
          <CardContent>
            {loading ? <p>{t.loading}</p> : items.length === 0 ? <p>{t.empty}</p> : (
              <ul className="category-manager-list">
                {items.map((category) => <li key={category.id}>
                  <div><strong>{category.name}</strong><small dir="ltr">/{category.slug}</small>{category.description && <p>{category.description}</p>}</div>
                  <div className="category-manager-item-actions">
                    <Button size="sm" variant="ghost" onClick={() => edit(category)} aria-label={t.edit}><Pencil size={14} /></Button>
                    <Button size="sm" variant="ghost" onClick={() => void remove(category)} aria-label={t.remove}><Trash2 size={14} /></Button>
                  </div>
                </li>)}
              </ul>
            )}
            <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}><RefreshCw size={13} />{ar ? "تحديث" : "Refresh"}</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
