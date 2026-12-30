"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, CircleHelp, Image, LayoutDashboard, Settings2, Users, Tags } from "lucide-react";
import { useLocale } from "@/components/locale-provider";

type StudioSection = "overview" | "stories" | "media" | "team" | "categories" | "settings" | "help";

const labels = {
  en: {
    workspace: "WORKSPACE", manage: "MANAGE", currentWorkspace: "Your newsroom",
    overview: "Overview", stories: "Stories", media: "Media library", team: "Team", categories: "Categories",
    settings: "Settings", help: "Help center", openSource: "OPEN SOURCE PLATFORM",
    selfHost: "Self-host your newsroom and keep control of your stories.", explore: "Explore the project",
  },
  ar: {
    workspace: "مساحة العمل", manage: "الإدارة", currentWorkspace: "غرفة أخبارك",
    overview: "نظرة عامة", stories: "القصص", media: "مكتبة الوسائط", team: "الفريق", categories: "التصنيفات",
    settings: "الإعدادات", help: "مركز المساعدة", openSource: "منصة مفتوحة المصدر",
    selfHost: "استضف غرفة أخبارك بنفسك واحتفظ بالتحكم في قصصك.", explore: "استكشف المشروع",
  },
} as const;

export function StudioNavigation({ activeSection }: { activeSection: StudioSection }) {
  const { locale, direction } = useLocale();
  const t = labels[locale];
  const primary = [
    { id: "overview" as const, href: "/studio", label: t.overview, Icon: LayoutDashboard },
    { id: "stories" as const, href: "/studio/stories", label: t.stories, Icon: BookOpen },
    { id: "media" as const, href: "/studio/media", label: t.media, Icon: Image },
    { id: "team" as const, href: "/studio/team", label: t.team, Icon: Users },
    { id: "categories" as const, href: "/studio/categories", label: t.categories, Icon: Tags },
  ];
  const manage = [
    { id: "settings" as const, href: "/studio/settings", label: t.settings, Icon: Settings2 },
    { id: "help" as const, href: "/studio/help", label: t.help, Icon: CircleHelp },
  ];

  return (
    <aside className="studio-sidebar" aria-label={t.workspace} dir={direction}>
      <Link className="studio-brand" href="/">
        <span className="studio-brand-mark">N</span>
        <span>Open Newsroom<small>EDITORIAL STUDIO</small></span>
      </Link>
      <div className="workspace-switcher">
        <span className="workspace-avatar">N</span>
        <span><strong>{t.currentWorkspace}</strong><small>{t.workspace}</small></span>
        <ArrowUpRight size={14} aria-hidden="true" />
      </div>
      <p className="sidebar-label">{t.workspace}</p>
      <nav className="studio-nav primary-nav">
        {primary.map(({ id, href, label, Icon }) => (
          <Link key={id} href={href} className={activeSection === id ? "active" : ""} aria-current={activeSection === id ? "page" : undefined}>
            <Icon size={17} strokeWidth={1.8} />{label}
          </Link>
        ))}
      </nav>
      <p className="sidebar-label tools-label">{t.manage}</p>
      <nav className="studio-nav">
        {manage.map(({ id, href, label, Icon }) => (
          <Link key={id} href={href} className={activeSection === id ? "active" : ""} aria-current={activeSection === id ? "page" : undefined}>
            <Icon size={17} strokeWidth={1.8} />{label}
          </Link>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="plan-card">
          <span className="plan-dot" />{t.openSource}
          <p>{t.selfHost}</p>
          <a href="https://github.com/dawoodalbarakani/open-newsroom">{t.explore} <ArrowUpRight size={13} /></a>
        </div>
      </div>
    </aside>
  );
}
