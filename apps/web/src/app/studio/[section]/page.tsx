import Link from "next/link";
import { StudioNavigation } from "@/components/studio-navigation";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioStories } from "@/components/studio-stories";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FolderOpen, Image, Settings2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import "@/app/studio/studio.css";
import "./section.css";
import "./stories.css";
import { Button } from "@/components/ui/button";
import { StudioSectionPlaceholder } from "@/components/studio-section-placeholder";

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
        <StudioNavigation activeSection="stories" />
        <section className="studio-main">
          <header className="studio-topbar"><div className="breadcrumbs"><Link href="/studio">Workspace</Link><span>/</span><strong>Stories</strong></div><Button asChild variant="ghost" size="sm"><Link href="/">View public site <ArrowUpRight size={14} /></Link></Button></header>
          <StudioStories />
        </section>
      </main>
    </StudioAuthGate>;
  }

  return (
    <StudioAuthGate>
      <StudioSectionPlaceholder section={section as Exclude<Section, "stories">} />
    </StudioAuthGate>
  );
}
