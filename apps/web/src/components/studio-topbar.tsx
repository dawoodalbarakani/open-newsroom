"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";

export function StudioTopbar({ page }: { page: "stories" | "editor" | "media" | "categories" }) {
  const { locale, direction } = useLocale();
  const t = locale === "ar"
    ? { workspace: "مساحة العمل", stories: "القصص", editor: "المحرر", media: "الوسائط", categories: "التصنيفات", publicSite: "عرض الموقع العام" }
    : { workspace: "Workspace", stories: "Stories", editor: "Editor", media: "Media", categories: "Categories", publicSite: "View public site" };

  return (
    <header className="studio-topbar" dir={direction}>
      <div className="breadcrumbs">
        <Link href="/studio">{t.workspace}</Link>
        <span>/</span>
        {page === "editor" && <><Link href="/studio/stories">{t.stories}</Link><span>/</span></>}
        <strong>{page === "stories" ? t.stories : page === "media" ? t.media : page === "categories" ? t.categories : t.editor}</strong>
      </div>
      <Button asChild variant="ghost" size="sm">
        <Link href="/">{t.publicSite} <ArrowUpRight size={14} /></Link>
      </Button>
    </header>
  );
}
