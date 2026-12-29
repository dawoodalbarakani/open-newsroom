"use client";

import Link from "next/link";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { useLocale } from "@/components/locale-provider";
import {
  ArrowUpRight, BookOpen, ChartNoAxesColumn, CircleHelp, FilePlus2,
  Files, Image, LayoutDashboard, Plus, Settings2, Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import "./studio.css";

const copy = {
  en: {
    nav: ["Overview", "Stories", "Media library", "Team"], manage: "MANAGE", workspaceLabel: "WORKSPACE",
    settings: "Settings", help: "Help center", openSource: "OPEN SOURCE PLATFORM",
    selfHost: "Self-host your newsroom and keep control of your stories.", explore: "Explore the project",
    workspace: "Workspace", overview: "Overview", publicSite: "View public site", newStory: "New story",
    kicker: "EDITORIAL WORKSPACE", title: "Your newsroom, in focus.",
    subtitle: "A clear view of your publishing workflow, content and team.", preview: "Workspace preview",
    noticeTitle: "Editorial workspace is taking shape",
    notice: "Core article workflows are available through the API. Live dashboards, media management and team tools are being connected.",
    content: "Content publishing", readyConnect: "Ready to connect", articleApi: "Article creation and editorial workflow API",
    review: "Editorial review", workflowReady: "Workflow ready", reviewStates: "Review, approval and publication states",
    media: "Media library", coming: "Coming next", mediaAssets: "Asset upload and media organization",
    audience: "Audience insights", planned: "Planned", analytics: "Engagement and readership analytics",
    capabilities: "Platform capabilities", capabilitiesDesc: "What your newsroom can build on", roadmap: "Roadmap",
    publishing: "Publishing workflow", draftReviewPublish: "Draft, review and publish", apiReady: "API ready",
    imagesAssets: "Images and story assets", inProgress: "In progress", collaboration: "Team collaboration",
    membersRoles: "Members and editorial roles", getStarted: "Get started", nextStep: "Take the next step with your newsroom",
    create: "Create a story", createDesc: "Start a new editorial draft", organize: "Organize media",
    organizeDesc: "Prepare visual assets", buildTeam: "Build your team", teamDesc: "Set up editorial collaboration",
    configure: "Configure newsroom", configureDesc: "Set language and identity", footer: "Independent publishing infrastructure",
    previewTag: "Preview",
  },
  ar: {
    nav: ["نظرة عامة", "القصص", "مكتبة الوسائط", "الفريق"], manage: "الإدارة", workspaceLabel: "مساحة العمل",
    settings: "الإعدادات", help: "مركز المساعدة", openSource: "منصة مفتوحة المصدر",
    selfHost: "استضف غرفة أخبارك بنفسك واحتفظ بالتحكم في قصصك.", explore: "استكشف المشروع",
    overview: "نظرة عامة", publicSite: "عرض الموقع العام", newStory: "قصة جديدة",
    kicker: "مساحة العمل التحريرية", title: "غرفة أخبارك، بصورة أوضح.",
    subtitle: "نظرة واضحة على سير النشر والمحتوى والفريق.", preview: "معاينة مساحة العمل",
    noticeTitle: "نعمل على تجهيز مساحة العمل التحريرية",
    notice: "واجهات المقالات الأساسية متاحة عبر API. يجري ربط لوحات المتابعة وإدارة الوسائط وأدوات الفريق.",
    content: "نشر المحتوى", readyConnect: "جاهز للربط", articleApi: "واجهة إنشاء المقالات وسير العمل التحريري",
    review: "المراجعة التحريرية", workflowReady: "سير العمل جاهز", reviewStates: "حالات المراجعة والاعتماد والنشر",
    media: "مكتبة الوسائط", coming: "قريباً", mediaAssets: "رفع الملفات وتنظيم الوسائط",
    audience: "تحليلات الجمهور", planned: "مخطط", analytics: "التفاعل وقراءات الجمهور",
    capabilities: "قدرات المنصة", capabilitiesDesc: "الإمكانات التي تدعم غرفة الأخبار", roadmap: "خارطة الطريق",
    publishing: "سير النشر", draftReviewPublish: "مسودة ومراجعة ونشر", apiReady: "واجهة API جاهزة",
    imagesAssets: "الصور وملفات القصص", inProgress: "قيد التطوير", collaboration: "التعاون بين الفريق",
    membersRoles: "الأعضاء والأدوار التحريرية", getStarted: "ابدأ الآن", nextStep: "الخطوة التالية لتجهيز غرفة الأخبار",
    create: "أنشئ قصة", createDesc: "ابدأ مسودة تحريرية جديدة", organize: "نظّم الوسائط",
    organizeDesc: "جهّز الملفات المرئية", buildTeam: "أنشئ فريقك", teamDesc: "جهّز التعاون التحريري",
    configure: "اضبط غرفة الأخبار", configureDesc: "حدّد اللغة والهوية", footer: "بنية مستقلة للنشر",
    previewTag: "معاينة",
  },
} as const;

function StudioOverview() {
  const { locale, direction } = useLocale();
  const t = copy[locale];
  const navigation = [
    { label: t.nav[0], href: "/studio", icon: LayoutDashboard, active: true },
    { label: t.nav[1], href: "/studio/stories", icon: BookOpen },
    { label: t.nav[2], href: "/studio/media", icon: Image },
    { label: t.nav[3], href: "/studio/team", icon: Users },
  ];
  const capabilities = [
    { label: t.publishing, detail: t.draftReviewPublish, icon: BookOpen, status: t.apiReady, tone: "success" as const },
    { label: t.media, detail: t.imagesAssets, icon: Image, status: t.inProgress, tone: "warning" as const },
    { label: t.collaboration, detail: t.membersRoles, icon: Users, status: t.inProgress, tone: "warning" as const },
  ];
  return (
    <main className="studio-shell" dir={direction}>
      <aside className="studio-sidebar" aria-label={t.nav[0]}>
        <Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link>
        <div className="workspace-switcher"><span className="workspace-avatar">N</span><span><strong>{t.workspace}</strong><small>Workspace</small></span><ArrowUpRight size={14} aria-hidden="true" /></div>
        <p className="sidebar-label">{t.workspaceLabel}</p>
        <nav className="studio-nav primary-nav">{navigation.map(({ label, href, icon: Icon, active }) => <Link key={href} href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}><Icon size={17} strokeWidth={1.8} />{label}</Link>)}</nav>
        <p className="sidebar-label tools-label">{t.manage}</p>
        <nav className="studio-nav"><Link href="/studio/settings"><Settings2 size={17} />{t.settings}</Link><Link href="/studio/help"><CircleHelp size={17} />{t.help}</Link></nav>
        <div className="sidebar-bottom"><div className="plan-card"><span className="plan-dot" />{t.openSource}<p>{t.selfHost}</p><a href="https://github.com/dawoodalbarakani/open-newsroom">{t.explore} <ArrowUpRight size={13} /></a></div></div>
      </aside>
      <section className="studio-main">
        <header className="studio-topbar"><div className="breadcrumbs"><span>{t.workspace}</span><span>/</span><strong>{t.overview}</strong></div><div className="topbar-actions"><Button asChild variant="ghost" size="sm"><Link href="/">{t.publicSite} <ArrowUpRight size={14} /></Link></Button><Button asChild size="sm"><Link href="/studio/stories/new"><Plus size={15} />{t.newStory}</Link></Button></div></header>
        <div className="studio-content">
          <div className="page-heading"><div><p className="studio-kicker">{t.kicker}</p><h1 className="text-balance">{t.title}</h1><p className="text-pretty">{t.subtitle}</p></div><Badge variant="outline">{t.preview}</Badge></div>
          <div className="preview-notice"><span className="notice-indicator" /><div><strong>{t.noticeTitle}</strong><span>{t.notice}</span></div><Badge variant="warning">{t.previewTag}</Badge></div>
          <section className="metric-grid" aria-label={t.capabilities}>
            <Card className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>{t.content}</span><BookOpen size={17} /></div><strong>{t.readyConnect}</strong><p>{t.articleApi}</p></CardContent></Card>
            <Card className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>{t.review}</span><Files size={17} /></div><strong>{t.workflowReady}</strong><p>{t.reviewStates}</p></CardContent></Card>
            <Card className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>{t.media}</span><Image size={17} /></div><strong>{t.coming}</strong><p>{t.mediaAssets}</p></CardContent></Card>
            <Card className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>{t.audience}</span><ChartNoAxesColumn size={17} /></div><strong>{t.planned}</strong><p>{t.analytics}</p></CardContent></Card>
          </section>
          <div className="studio-columns">
            <Card className="activity-card"><CardHeader className="section-card-heading"><div><CardTitle>{t.capabilities}</CardTitle><CardDescription>{t.capabilitiesDesc}</CardDescription></div><Badge variant="outline">{t.roadmap}</Badge></CardHeader><CardContent className="capability-list">{capabilities.map(({ label, detail, icon: Icon, status, tone }) => <div className="capability-row" key={label}><span className="capability-icon"><Icon size={17} /></span><span className="capability-copy"><strong>{label}</strong><small>{detail}</small></span><Badge variant={tone}>{status}</Badge></div>)}</CardContent></Card>
            <Card className="quick-card"><CardHeader><CardTitle>{t.getStarted}</CardTitle><CardDescription>{t.nextStep}</CardDescription></CardHeader><CardContent className="quick-actions"><Link href="/studio/stories/new"><span className="quick-icon coral"><FilePlus2 size={17} /></span><span><strong>{t.create}</strong><small>{t.createDesc}</small></span><ArrowUpRight size={15} /></Link><Link href="/studio/media"><span className="quick-icon sage"><Image size={17} /></span><span><strong>{t.organize}</strong><small>{t.organizeDesc}</small></span><ArrowUpRight size={15} /></Link><Link href="/studio/team"><span className="quick-icon blue"><Users size={17} /></span><span><strong>{t.buildTeam}</strong><small>{t.teamDesc}</small></span><ArrowUpRight size={15} /></Link><Link href="/studio/settings"><span className="quick-icon sand"><Settings2 size={17} /></span><span><strong>{t.configure}</strong><small>{t.configureDesc}</small></span><ArrowUpRight size={15} /></Link></CardContent></Card>
          </div>
          <footer className="studio-footer"><span>OPEN NEWSROOM · EDITORIAL STUDIO</span><span>{t.footer} <ArrowUpRight size={12} /></span></footer>
        </div>
      </section>
    </main>
  );
}

export default function StudioPage() {
  return <StudioAuthGate><StudioOverview /></StudioAuthGate>;
}
