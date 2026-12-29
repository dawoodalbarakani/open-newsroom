import Link from "next/link";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioStories } from "@/components/studio-stories";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FolderOpen, Image, Settings2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import "@/app/studio/studio.css";
import "./section.css";
import "./stories.css";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const sections = {
  stories: { title: "Stories", description: "Create, review and publish newsroom content.", icon: FolderOpen, next: "The story list will appear here when the content API is connected." },
  media: { title: "Media library", description: "Keep images and documents organized for every story.", icon: Image, next: "Media uploads and asset management are part of the next integration phase." },
  team: { title: "Team", description: "Manage newsroom members and editorial roles.", icon: Users, next: "Team management will use the organization membership API." },
  settings: { title: "Settings", description: "Configure your newsroom identity and publishing preferences.", icon: Settings2, next: "Branding, localization and publishing settings are being prepared." },
  help: { title: "Help center", description: "Guides for running an independent newsroom.", icon: FolderOpen, next: "Documentation and guided onboarding will be added here." },
} as const;

type Section = keyof typeof sections;

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

export default async function StudioSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!(section in sections)) notFound();
  if (section === "stories") {
    return <StudioAuthGate>
      <main className="studio-shell">
        <aside className="studio-sidebar" aria-label="Studio navigation">
          <Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link>
          <div className="workspace-switcher"><span className="workspace-avatar">N</span><span><strong>Your newsroom</strong><small>Workspace</small></span></div>
          <p className="sidebar-label">WORKSPACE</p>
          <nav className="studio-nav primary-nav">
            <Link href="/studio"><FolderOpen size={17} />Overview</Link>
            <Link href="/studio/stories" className="active" aria-current="page"><FolderOpen size={17} />Stories</Link>
            <Link href="/studio/media"><Image size={17} />Media library</Link>
            <Link href="/studio/team"><Users size={17} />Team</Link>
          </nav>
          <p className="sidebar-label tools-label">MANAGE</p>
          <nav className="studio-nav"><Link href="/studio/settings"><Settings2 size={17} />Settings</Link></nav>
        </aside>
        <section className="studio-main">
          <header className="studio-topbar"><div className="breadcrumbs"><Link href="/studio">Workspace</Link><span>/</span><strong>Stories</strong></div><Button asChild variant="ghost" size="sm"><Link href="/">View public site <ArrowUpRight size={14} /></Link></Button></header>
          <StudioStories />
        </section>
      </main>
    </StudioAuthGate>;
  }

  const item = sections[section as Section];
  const Icon = item.icon;
  return (
    <StudioAuthGate>
      <main className="studio-shell">
        <aside className="studio-sidebar">
          <Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link>
          <nav className="studio-nav primary-nav"><Link href="/studio">← Overview</Link></nav>
        </aside>
        <section className="studio-main">
          <header className="studio-topbar"><div className="breadcrumbs"><Link href="/studio">My newsroom</Link><span>/</span><strong>{item.title}</strong></div><Badge variant="outline">Preview</Badge></header>
          <div className="studio-content section-placeholder">
            <Button asChild variant="ghost" size="sm"><Link href="/studio"><ArrowLeft size={15} />Back to overview</Link></Button>
            <div className="section-placeholder-heading"><span className="section-placeholder-icon"><Icon size={23} /></span><p className="studio-kicker">EDITORIAL WORKSPACE</p><h1>{item.title}</h1><p>{item.description}</p></div>
            <Card><CardContent className="section-placeholder-card"><Badge variant="secondary">Coming in the next phase</Badge><p>{item.next}</p><Button asChild variant="outline"><Link href="https://github.com/dawoodalbarakani/open-newsroom">Follow development <ArrowUpRight size={14} /></Link></Button></CardContent></Card>
          </div>
        </section>
      </main>
    </StudioAuthGate>
  );
}
