import Link from "next/link";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioStories } from "@/components/studio-stories";
import { ArrowUpRight, FolderOpen, Image, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import "@/app/studio/studio.css";
import "../../[section]/stories.css";

export default function NewStoryPage() {
  return (
    <StudioAuthGate>
      <main className="studio-shell">
        <aside className="studio-sidebar" aria-label="Studio navigation">
          <Link className="studio-brand" href="/"><span className="studio-brand-mark">N</span><span>Open Newsroom<small>EDITORIAL STUDIO</small></span></Link>
          <nav className="studio-nav primary-nav"><Link href="/studio"><FolderOpen size={17} />Overview</Link><Link href="/studio/stories" className="active"><FolderOpen size={17} />Stories</Link><Link href="/studio/media"><Image size={17} />Media library</Link><Link href="/studio/team"><Users size={17} />Team</Link></nav>
        </aside>
        <section className="studio-main">
          <header className="studio-topbar"><div className="breadcrumbs"><Link href="/studio">Workspace</Link><span>/</span><strong>New story</strong></div><Button asChild variant="ghost" size="sm"><Link href="/">View public site <ArrowUpRight size={14} /></Link></Button></header>
          <StudioStories initialCreateOpen />
        </section>
      </main>
    </StudioAuthGate>
  );
}
