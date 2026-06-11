import { useState } from "react";

const mun = (file: string) => `/mun/${file}`;

export function GoldStars({ className = "" }: { className?: string }) {
  return (
    <a className={`mun-stars ${className}`} href="/" aria-label="Back to homepage">
      <span />
      <span />
    </a>
  );
}

export function BurgerMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mun-burger">
      <button
        className="mun-burger__trigger"
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <img src={mun("Burger Menu Closed.png")} alt="" draggable={false} />
      </button>

      <div className={`mun-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="mun-menu__top">
          <span className="mun-menu__star" aria-hidden="true" />
        </div>

        <nav className="mun-menu__links" aria-label="Project navigation">
          <a href="/research">Research</a>
          <a href="/#projects">Projects</a>
          <a href="/contact">Contact</a>
        </nav>

        <p>Made by Jago Kinloch Bakshy, 2026</p>
      </div>
    </div>
  );
}

export function TopBar() {
  return (
    <header className="mun-topbar">
      <a className="mun-topbar__name" href="/">
        JAGO BAKSHY
      </a>
      <GoldStars />
      <BurgerMenu />
    </header>
  );
}
