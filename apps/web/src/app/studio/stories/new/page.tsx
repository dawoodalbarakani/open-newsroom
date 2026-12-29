import Link from "next/link";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { ArrowLeft, FilePlus2, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import "../../studio.css";
import "./editor.css";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewStoryPage() {
  return (
    <main className="studio-shell">
      <aside className="studio-sidebar"><Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link><nav className="studio-nav primary-nav"><Link href="/studio">← Overview</Link></nav></aside>
      <section className="studio-main">
        <header className="studio-topbar"><div className="breadcrumbs"><Link href="/studio">My newsroom</Link><span>/</span><strong>New story</strong></div><Badge variant="outline">Editor preview</Badge></header>
        <div className="studio-content section-placeholder">
          <Button asChild variant="ghost" size="sm"><Link href="/studio"><ArrowLeft size={15} />Back to overview</Link></Button>
          <div className="section-placeholder-heading"><span className="section-placeholder-icon"><FilePlus2 size={23} /></span><p className="studio-kicker">EDITORIAL WORKSPACE</p><h1>Start a new story</h1><p>The writing experience will connect to the article and revision APIs in the next implementation phase.</p></div>
          <Card><CardHeader><CardTitle>Story editor foundation</CardTitle></CardHeader><CardContent className="section-placeholder-card">
            <label className="editor-label" htmlFor="story-title">Headline</label><input id="story-title" className="editor-field" placeholder="Write a clear, compelling headline" disabled />
            <label className="editor-label" htmlFor="story-summary">Summary</label><textarea id="story-summary" className="editor-field editor-textarea" placeholder="Add a short summary for readers and search engines" disabled />
            <label className="editor-label" htmlFor="story-body">Story body</label><div id="story-body" className="editor-canvas" aria-disabled="true">Your story starts here…</div>
            <div className="editor-actions"><Badge variant="secondary">Draft editor not connected</Badge><Button disabled><Save size={15} />Save draft</Button></div>
          </CardContent></Card>
        </div>
      </section>
    </main>
  );
}
