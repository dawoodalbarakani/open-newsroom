"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const messages = {
  en: {
    overview: "Overview", workspace: "Workspace", preview: "Preview", back: "Back to overview",
    kicker: "EDITORIAL WORKSPACE", coming: "Coming in the next phase", follow: "Follow development",
    media: ["Media library", "Keep images and documents organized for every story.", "Media uploads and asset management are part of the next integration phase."],
    team: ["Team", "Manage newsroom members and editorial roles.", "Team management will use the organization membership API."],
    settings: ["Settings", "Configure your newsroom identity and publishing preferences.", "Branding, localization and publishing settings are being prepared."],
    help: ["Help center", "Guides for running an independent newsroom.", "Documentation and guided onboarding will be added here."],
  },
  ar: {
    overview: "نظرة عامة", workspace: "مساحة العمل", preview: "معاينة", back: "العودة إلى النظرة العامة",
    kicker: "مساحة العمل التحريرية", coming: "ستتوفر في المرحلة القادمة", follow: "تابع التطوير",
    media: ["مكتبة الوسائط", "نظّم الصور والمستندات الخاصة بكل قصة.", "رفع الوسائط وإدارتها ضمن مرحلة التكامل القادمة."],
    team: ["الفريق", "إدارة أعضاء غرفة الأخبار والأدوار التحريرية.", "ستعتمد إدارة الفريق على واجهة عضويات المؤسسة."],
    settings: ["الإعدادات", "اضبط هوية غرفة الأخبار وتفضيلات النشر.", "يجري تجهيز إعدادات الهوية والتعريب والنشر."],
    help: ["مركز المساعدة", "أدلة تشغيل وإدارة غرفة أخبار مستقلة.", "ستضاف الوثائق وإرشادات البدء خطوة بخطوة."],
  },
} as const;

export function StudioSectionPlaceholder({ section }: { section: "media" | "team" | "settings" | "help" }) {
  const { locale, direction } = useLocale();
  const t = messages[locale];
  const [title, description, next] = t[section];
  return (
    <main className="studio-shell" dir={direction}>
      <aside className="studio-sidebar">
        <Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link>
        <nav className="studio-nav primary-nav"><Link href="/studio"><ArrowLeft size={16} />{t.overview}</Link></nav>
      </aside>
      <section className="studio-main">
        <header className="studio-topbar"><div className="breadcrumbs"><Link href="/studio">{t.workspace}</Link><span>/</span><strong>{title}</strong></div><Badge variant="outline">{t.preview}</Badge></header>
        <div className="studio-content section-placeholder">
          <Button asChild variant="ghost" size="sm"><Link href="/studio"><ArrowLeft size={15} />{t.back}</Link></Button>
          <div className="section-placeholder-heading"><p className="studio-kicker">{t.kicker}</p><h1>{title}</h1><p>{description}</p></div>
          <Card><CardContent className="section-placeholder-card"><Badge variant="secondary">{t.coming}</Badge><p>{next}</p><Button asChild variant="outline"><Link href="https://github.com/dawoodalbarakani/open-newsroom">{t.follow} <ArrowUpRight size={14} /></Link></Button></CardContent></Card>
        </div>
      </section>
    </main>
  );
}
