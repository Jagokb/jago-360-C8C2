import { useEffect, useState } from "react";
import { ProjectGrid } from "./components/ProjectGrid";
import { ProjectIndex } from "./components/ProjectIndex";
import { Sidebar } from "./components/Sidebar";
import type { PortfolioView } from "./components/ViewToggle";
import { ContactPage } from "./pages/ContactPage";
import { InteriorArchitecturePage } from "./pages/InteriorArchitecturePage";
import { MunPage } from "./pages/MunPage";
import { PhilosophyOfMeaningPage } from "./pages/PhilosophyOfMeaningPage";
import { ResearchPage } from "./pages/ResearchPage";

export default function App() {
  const [view, setView] = useState<PortfolioView>("grid");
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const syncPath = () => setPath(window.location.pathname);
    window.addEventListener("popstate", syncPath);
    return () => window.removeEventListener("popstate", syncPath);
  }, []);

  if (path === "/mun" || path === "/mun/") {
    return <MunPage />;
  }

  if (path === "/interior-architecture" || path === "/interior-architecture/") {
    return <InteriorArchitecturePage />;
  }

  if (path === "/philosophy-of-meaning" || path === "/philosophy-of-meaning/") {
    return <PhilosophyOfMeaningPage />;
  }

  if (path === "/contact" || path === "/contact/") {
    return <ContactPage />;
  }

  if (path === "/research" || path === "/research/") {
    return <ResearchPage />;
  }

  return (
    <main className="portfolio-shell">
      <Sidebar view={view} onViewChange={setView} />

      <section className="portfolio-stage" aria-live="polite">
        <div className={`portfolio-view portfolio-view--grid ${view === "grid" ? "is-active" : ""}`}>
          <ProjectGrid />
        </div>
        <div className={`portfolio-view portfolio-view--index ${view === "index" ? "is-active" : ""}`}>
          <ProjectIndex />
        </div>
      </section>
    </main>
  );
}
