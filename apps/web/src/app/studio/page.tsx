import Link from "next/link";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import {
  ArrowUpRight, Bell, BookOpen, ChartNoAxesColumn, ChevronDown, CircleHelp, FilePlus2,
  Files, Image, LayoutDashboard, Plus, Search, Settings2, Users,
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
const metrics = [
  { label: "Published stories", value: "—", note: "Connect your newsroom to see totals", icon: BookOpen },
  { label: "In review", value: "—", note: "Editorial queue is not connected", icon: Files },
  { label: "Drafts", value: "—", note: "Your drafts will appear here", icon: FilePlus2 },
  { label: "Audience", value: "—", note: "Analytics are not configured", icon: ChartNoAxesColumn },
];

export default function StudioPage() {
  return (
    <main className="studio-shell">
      <aside className="studio-sidebar" aria-label="Studio navigation">
        <Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link>
        <div className="workspace-switcher"><span className="workspace-avatar">M</span><span><strong>My newsroom</strong><small>Demo workspace</small></span><ChevronDown size={15} aria-hidden="true" /></div>
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="studio-nav primary-nav">{navigation.map(({ label, href, icon: Icon, active }) => <Link key={label} href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}><Icon size={17} strokeWidth={1.8} />{label}{label === "Stories" ? <span className="nav-count">0</span> : null}</Link>)}</nav>
        <p className="sidebar-label tools-label">PREFERENCES</p>
        <nav className="studio-nav"><Link href="/studio/settings"><Settings2 size={17} />Settings</Link><Link href="/studio/help"><CircleHelp size={17} />Help center</Link></nav>
        <div className="sidebar-bottom"><div className="plan-card"><span className="plan-dot" />OPEN SOURCE EDITION<p>Self-host your newsroom and keep control of your stories.</p><a href="https://github.com/dawoodalbarakani/open-newsroom">View project <ArrowUpRight size={13} /></a></div><div className="profile-row"><span className="profile-avatar">G</span><span><strong>Guest editor</strong><small>Preview mode</small></span><Settings2 size={16} /></div></div>
      </aside>
      <section className="studio-main">
        <header className="studio-topbar"><div className="breadcrumbs"><span>My newsroom</span><span>/</span><strong>Overview</strong></div><div className="topbar-actions"><Button variant="ghost" size="icon" aria-label="Search"><Search size={18} /></Button><Button variant="ghost" size="icon" aria-label="Notifications"><Bell size={18} /></Button><span className="topbar-divider" /><Button asChild variant="outline" size="sm"><Link href="/studio/login">Sign in</Link></Button><Button asChild variant="outline" size="sm"><Link href="/">View public site <ArrowUpRight size={14} /></Link></Button></div></header>
        <div className="studio-content">
          <div className="page-heading"><div><p className="studio-kicker">YOUR WORKSPACE AT A GLANCE</p><h1>Good morning, editor.</h1><p>Here’s what’s happening across your newsroom today.</p></div><Button asChild><Link href="/studio/login"><Plus size={16} />Sign in to create a story</Link></Button></div>
          <div className="preview-notice"><span className="notice-indicator" /><div><strong>Studio preview</strong><span>The editorial workspace is still in preview mode. Sign in to establish a secure API session; article editing and live workspace data are the next integration step.</span></div><Badge variant="outline">Preview</Badge></div>
          <section className="metric-grid" aria-label="Newsroom metrics">{metrics.map(({ label, value, note, icon: Icon }) => <Card key={label} className="metric-card"><CardContent className="metric-content"><div className="metric-top"><span>{label}</span><Icon size={17} /></div><strong>{value}</strong><p>{note}</p></CardContent></Card>)}</section>
          <div className="studio-columns">
            <Card className="activity-card"><CardHeader className="section-card-heading"><div><CardTitle>Editorial activity</CardTitle><CardDescription>Recent work from your team</CardDescription></div><Button variant="ghost" size="sm" disabled>View all <ArrowUpRight size={14} /></Button></CardHeader><CardContent><div className="empty-activity"><span className="empty-icon"><Files size={21} /></span><strong>Your newsroom is ready for its first story</strong><p>Drafts, reviews and published stories will be listed here as your team starts working.</p><Button asChild variant="outline"><Link href="/studio/login">Sign in to start a story</Link></Button></div></CardContent></Card>
            <Card className="quick-card"><CardHeader><CardTitle>Quick actions</CardTitle><CardDescription>Move your newsroom forward</CardDescription></CardHeader><CardContent className="quick-actions"><Link href="/studio/login"><span className="quick-icon coral"><FilePlus2 size={17} /></span><span><strong>Write a story</strong><small>Sign in to create a draft</small></span><ArrowUpRight size={15} /></Link><Link href="/studio/media"><span className="quick-icon sage"><Image size={17} /></span><span><strong>Upload media</strong><small>Organize images and files</small></span><ArrowUpRight size={15} /></Link><Link href="/studio/team"><span className="quick-icon blue"><Users size={17} /></span><span><strong>Invite your team</strong><small>Collaborate with editors</small></span></Link><Link href="/studio/settings"><span className="quick-icon sand"><Settings2 size={17} /></span><span><strong>Configure newsroom</strong><small>Set language and branding</small></span></Link></CardContent></Card>
          </div>
          <footer className="studio-footer"><span>OPEN NEWSROOM · EDITORIAL STUDIO</span><span>Built for independent publishing <ArrowUpRight size={12} /></span></footer>
        </div>
      </section>
    </main>
  );
}
