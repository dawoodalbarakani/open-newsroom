import { StudioNavigation } from "@/components/studio-navigation";
import { StudioTopbar } from "@/components/studio-topbar";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioStories } from "@/components/studio-stories";
import { notFound } from "next/navigation";
import "@/app/studio/studio.css";
import "./section.css";
import "./stories.css";
import { StudioSectionPlaceholder } from "@/components/studio-section-placeholder";
import { StudioTeam } from "@/components/studio-team";
import { StudioMedia } from "@/components/studio-media";

const sections = ["stories", "media", "team", "settings", "help"] as const;

type Section = (typeof sections)[number];

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export default async function StudioSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.includes(section as Section)) notFound();
  if (section === "team") return <StudioAuthGate><StudioTeam /></StudioAuthGate>;
  if (section === "media") return <StudioAuthGate><StudioMedia /></StudioAuthGate>;

  if (section === "stories") {
    return <StudioAuthGate>
      <main className="studio-shell">
        <StudioNavigation activeSection="stories" />
        <section className="studio-main">
          <StudioTopbar page="stories" />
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
