import { PortfolioView, ViewToggle } from "./ViewToggle";

interface SidebarProps {
  view: PortfolioView;
  onViewChange: (view: PortfolioView) => void;
}

function StarIcon() {
  return <span className="sidebar__star" aria-hidden="true" />;
}

export function Sidebar({ view, onViewChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar__intro">
        <h1>JAGO BAKSHY</h1>
        <p>A portfolio to showcase the world of Jago, an interactive experience.</p>
      </div>

      <div className="sidebar__stars" aria-hidden="true">
        <StarIcon />
        <StarIcon />
      </div>

      <nav className="sidebar__nav" aria-label="Portfolio sections">
        <a id="research" href="/research" className="sidebar__pill">
          Research
        </a>
        <button id="projects" type="button" className="sidebar__pill">
          Projects
        </button>
        <div className="sidebar__contact-row">
          <a id="contact" href="/contact" className="sidebar__pill sidebar__pill--contact">
            Contact
          </a>
          <ViewToggle view={view} onChange={onViewChange} />
        </div>
      </nav>
    </aside>
  );
}
