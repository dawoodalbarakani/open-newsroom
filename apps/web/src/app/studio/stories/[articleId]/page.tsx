import Link from "next/link";
import { notFound } from "next/navigation";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioArticleEditor } from "@/components/studio-article-editor";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import "@/app/studio/studio.css";
import "./editor.css";

export default async function StoryEditorPage({ params }: { params: Promise<{ articleId: string }> }) {
  const { articleId } = await params;
  if (!articleId || articleId === "new") notFound();

  return (
    <StudioAuthGate>
      <main className="studio-shell">
        <aside className="studio-sidebar" aria-label="Studio navigation">
          <Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link>
          <nav className="studio-nav primary-nav"><Link href="/studio"><FolderOpen size={17} />Overview</Link><Link href="/studio/stories" className="active" aria-current="page"><FolderOpen size={17} />Stories</Link></nav>
        </aside>
        <section className="studio-main">
          <header className="studio-topbar"><div className="breadcrumbs"><Link href="/studio">Workspace</Link><span>/</span><Link href="/studio/stories">Stories</Link><span>/</span><strong>Editor</strong></div><Button asChild variant="ghost" size="sm"><Link href="/">View public site <ArrowUpRight size={14} /></Link></Button></header>
          <StudioArticleEditor articleId={articleId} />
        </section>
      </main>
    </StudioAuthGate>
  );
}
