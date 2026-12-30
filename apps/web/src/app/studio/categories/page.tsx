import { StudioNavigation } from "@/components/studio-navigation";
import { StudioTopbar } from "@/components/studio-topbar";
import { StudioAuthGate } from "@/components/studio-auth-gate";
import { StudioCategories } from "@/components/studio-categories";
import "@/app/studio/studio.css";
import "./categories.css";

export default function StudioCategoriesPage() {
  return (
    <StudioAuthGate>
      <main className="studio-shell">
        <StudioNavigation activeSection="categories" />
        <section className="studio-main">
          <StudioTopbar page="categories" />
          <StudioCategories />
        </section>
      </main>
    </StudioAuthGate>
  );
}
