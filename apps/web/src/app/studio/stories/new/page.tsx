import { StudioNavigation } from "@/components/studio-navigation";
import { StudioTopbar } from "@/components/studio-topbar";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioStories } from "@/components/studio-stories";

import "@/app/studio/studio.css";
import "@/app/studio/[section]/stories.css";

export default function NewStoryPage() {
  return (
    <StudioAuthGate>
      <main className="studio-shell">
        <StudioNavigation activeSection="stories" />
        <section className="studio-main">
          <StudioTopbar page="stories" />
          <StudioStories initialCreateOpen />
        </section>
      </main>
    </StudioAuthGate>
  );
}
