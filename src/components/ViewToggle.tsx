export type PortfolioView = "grid" | "index";

interface ViewToggleProps {
  view: PortfolioView;
  onChange: (view: PortfolioView) => void;
}

export function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div className="view-toggle" aria-label="Select portfolio view">
      <button
        className={`view-toggle__button ${view === "grid" ? "is-active" : ""}`}
        type="button"
        aria-label="Grid view"
        aria-pressed={view === "grid"}
        onClick={() => onChange("grid")}
      >
        <span className="view-toggle__dots" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
      <button
        className={`view-toggle__button ${view === "index" ? "is-active" : ""}`}
        type="button"
        aria-label="Index view"
        aria-pressed={view === "index"}
        onClick={() => onChange("index")}
      >
        <span className="view-toggle__lines" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
    </div>
  );
}
