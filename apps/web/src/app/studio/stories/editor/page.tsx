import Link from "next/link";
import { StudioNavigation } from "@/components/studio-navigation";
import { StudioTopbar } from "@/components/studio-topbar";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioArticleEditorRoute } from "@/components/studio-article-editor";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import "@/app/studio/studio.css";
import "./editor.css";

export default function StoryEditorPage() {
  return (
    <StudioAuthGate>
      <main className="studio-shell">
        <StudioNavigation activeSection="stories" />
        <section className="studio-main">
          <StudioTopbar page="editor" />
          <StudioArticleEditorRoute />
        </section>
      </main>
    </StudioAuthGate>
  );
}
