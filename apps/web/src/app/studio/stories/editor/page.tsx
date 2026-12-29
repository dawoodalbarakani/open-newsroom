import Link from "next/link";
import { StudioNavigation } from "@/components/studio-navigation";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioArticleEditorRoute } from "@/components/studio-article-editor";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import "@/app/studio/studio.css";
import "./editor.css";

export default function StoryEditorPage() {
  return (
    <StudioAuthGate>
      <main className="studio-shell">
        <StudioNavigation activeSection="stories" />
        <section className="studio-main">
          <header className="studio-topbar"><div className="breadcrumbs"><Link href="/studio">Workspace</Link><span>/</span><Link href="/studio/stories">Stories</Link><span>/</span><strong>Editor</strong></div><Button asChild variant="ghost" size="sm"><Link href="/">View public site <ArrowUpRight size={14} /></Link></Button></header>
          <StudioArticleEditorRoute />
        </section>
      </main>
    </StudioAuthGate>
  );
}
