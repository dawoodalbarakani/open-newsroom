import Link from "next/link";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import {
  ArrowUpRight, BookOpen, ChartNoAxesColumn, CircleHelp, FilePlus2,
  Files, Image, LayoutDashboard, Plus, Settings2, Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import "./studio.css";

const navigation = [
  { label: "Overview", href: "/studio", icon: LayoutDashboard, active: true },
  { label: "Stories", href: "/studio/stories", icon: BookOpen },
  { label: "Media library", href: "/studio/media", icon: Image },
  { label: "Team", href: "/studio/team", icon: Users },
];
const capabilities = [
  { label: "Publishing workflow", detail: "Draft, review and publish", icon: BookOpen, status: "API ready", tone: "success" as const },
  { label: "Media library", detail: "Images and story assets", icon: Image, status: "In progress", tone: "warning" as const },
  { label: "Team collaboration", detail: "Members and editorial roles", icon: Users, status: "In progress", tone: "warning" as const },
];

function StudioOverview() {
  return (
    <main className="studio-shell">
      <aside className="studio-sidebar" aria-label="Studio navigation">
        <Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link>
        <div className="workspace-switcher"><span className="workspace-avatar">N</span><span><strong>Your newsroom</strong><small>Workspace</small></span><ArrowUpRight size={14} aria-hidden="true" /></div>
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="studio-nav primary-nav">{navigation.map(({ label, href, icon: Icon, active }) => <Link key={label} href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}><Icon size={17} strokeWidth={1.8} />{label}</Link>)}</nav>
        <p className="sidebar-label tools-label">MANAGE</p>
        <nav className="studio-nav"><Link href="/studio/settings"><Settings2 size={17} />Settings</Link><Link href="/studio/help"><CircleHelp size={17} />Help center</Link></nav>
        <div className="sidebar-bottom"><div className="plan-card"><span className="plan-dot" />OPEN SOURCE PLATFORM<p>Self-host your newsroom and keep control of your stories.</p><a href="https://github.com/dawoodalbarakani/open-newsroom">Explore the project <ArrowUpRight size={13} /></a></div></div>
      </aside>
      <section className="studio-main">
        <header className="studio-topbar"><div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>Overview</strong></div><div className="topbar-actions"><Button asChild variant="ghost" size="sm"><Link href="/">View public site <ArrowUpRight size={14} /></Link></Button><Button asChild size="sm"><Link href="/studio/stories/new"><Plus size={15} />New story</Link></Button></div></header>
        <div className="studio-content">
          <div className="page-heading"><div><p className="studio-kicker">EDITORIAL WORKSPACE</p><h1 className="text-balance">Your newsroom, in focus.</h1><p className="text-pretty">A clear view of your publishing workflow, content and team.</p></div><Badge variant="outline">Workspace preview</Badge></div>
          <div className="preview-notice"><span className="notice-indicator" /><div><strong>Editorial workspace is taking shape</strong><span>Core article workflows are available through the API. Live dashboards, media management and team tools are being connected.</span></div><Badge variant="warning">Preview</Badge></div>
          <section className="metric-grid" aria-label="Newsroom capabilities">
            <Card className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>Content publishing</span><BookOpen size={17} /></div><strong>Ready to connect</strong><p>Article creation and editorial workflow API</p></CardContent></Card>
            <Card className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>Editorial review</span><Files size={17} /></div><strong>Workflow ready</strong><p>Review, approval and publication states</p></CardContent></Card>
            <Card className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>Media library</span><Image size={17} /></div><strong>Coming next</strong><p>Asset upload and media organization</p></CardContent></Card>
            <Card className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>Audience insights</span><ChartNoAxesColumn size={17} /></div><strong>Planned</strong><p>Engagement and readership analytics</p></CardContent></Card>
          </section>
          <div className="studio-columns">
            <Card className="activity-card"><CardHeader className="section-card-heading"><div><CardTitle>Platform capabilities</CardTitle><CardDescription>What your newsroom can build on</CardDescription></div><Badge variant="outline">Roadmap</Badge></CardHeader><CardContent className="capability-list">{capabilities.map(({ label, detail, icon: Icon, status, tone }) => <div className="capability-row" key={label}><span className="capability-icon"><Icon size={17} /></span><span className="capability-copy"><strong>{label}</strong><small>{detail}</small></span><Badge variant={tone}>{status}</Badge></div>)}</CardContent></Card>
            <Card className="quick-card"><CardHeader><CardTitle>Get started</CardTitle><CardDescription>Take the next step with your newsroom</CardDescription></CardHeader><CardContent className="quick-actions"><Link href="/studio/stories/new"><span className="quick-icon coral"><FilePlus2 size={17} /></span><span><strong>Create a story</strong><small>Start a new editorial draft</small></span><ArrowUpRight size={15} /></Link><Link href="/studio/media"><span className="quick-icon sage"><Image size={17} /></span><span><strong>Organize media</strong><small>Prepare visual assets</small></span><ArrowUpRight size={15} /></Link><Link href="/studio/team"><span className="quick-icon blue"><Users size={17} /></span><span><strong>Build your team</strong><small>Set up editorial collaboration</small></span><ArrowUpRight size={15} /></Link><Link href="/studio/settings"><span className="quick-icon sand"><Settings2 size={17} /></span><span><strong>Configure newsroom</strong><small>Set language and identity</small></span><ArrowUpRight size={15} /></Link></CardContent></Card>
          </div>
          <footer className="studio-footer"><span>OPEN NEWSROOM · EDITORIAL STUDIO</span><span>Independent publishing infrastructure <ArrowUpRight size={12} /></span></footer>
        </div>
      </section>
    </main>
  );
}

export default function StudioPage() {
  return <StudioAuthGate><StudioOverview /></StudioAuthGate>;
}
