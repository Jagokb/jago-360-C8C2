import { useState } from "react";
import { GoldStars, TopBar } from "../components/ProjectChrome";

const mun = (file: string) => `/mun/${file}`;

function GavelReveal() {
  const [struck, setStruck] = useState(false);

  return (
    <section className="mun-gavel" aria-label="MUN results">
      <button className="mun-gavel__button" type="button" onClick={() => setStruck((value) => !value)} aria-pressed={struck}>
        <img
          className={struck ? "is-hidden" : ""}
          src={mun("gavel-open.png")}
          alt="Raised gavel"
          draggable={false}
        />
        <img
          className={struck ? "" : "is-hidden"}
          src={mun("gavel-closed.png")}
          alt="Struck gavel"
          draggable={false}
        />
      </button>

      <div className={`mun-gavel__stats ${struck ? "is-visible" : ""}`} aria-hidden={!struck}>
        <strong>1</strong> RESOLUTIONS PASSED
        <br />
        <strong>2</strong> AMENDMENTS
      </div>
    </section>
  );
}

function PhotoGallery() {
  return (
    <section className="mun-gallery" aria-label="MUN photo gallery">
      <img className="mun-gallery__trail" src={mun("MUN20.png")} alt="Barcelona hillside trail" draggable={false} />
      <img className="mun-gallery__portrait" src={mun("MUN10.png")} alt="Jago at MUN" draggable={false} />
      <img className="mun-gallery__portrait" src={mun("MUN9.png")} alt="Committee room moment" draggable={false} />
      <img src={mun("MUN11.png")} alt="Delegates with dog" draggable={false} />
      <img src={mun("MUN12.png")} alt="Delegate selfie" draggable={false} />
      <img src={mun("MUN13.png")} alt="Jago travelling to MUN" draggable={false} />
      <img src={mun("MUN14.png")} alt="BIMUN opening ceremony" draggable={false} />
      <img className="mun-gallery__wide" src={mun("MUN15.png")} alt="Two delegates at BIMUN" draggable={false} />
      <img className="mun-gallery__wide" src={mun("MUN16.png")} alt="BIMUN ESADE team" draggable={false} />
    </section>
  );
}

export function MunPage() {
  const documents = ["MUN1.png", "MUN2.png", "MUN3.png", "MUN4.png", "MUN6.png"];

  return (
    <main className="mun-page">
      <TopBar />

      <section className="mun-intro">
        <h1>MODEL UNITED NATIONS 2026</h1>
        <p>
          Over 2025, I wanted to try Model United Nations because I love debate and systems thinking. MUN
          became one of my proudest projects of the year.
        </p>
      </section>

      <section className="mun-hero-grid" aria-label="MUN highlights">
        <img className="mun-hero-grid__hero" src={mun("MUN18.png")} alt="MUN BFIS delegation" draggable={false} />
        <img className="mun-hero-grid__audience" src={mun("MUN19.png")} alt="Delegates seated at BIMUN" draggable={false} />
        <img className="mun-hero-grid__elevator" src={mun("MUN8.png")} alt="Elevator selfie" draggable={false} />
        <img className="mun-hero-grid__selfie" src={mun("MUN7.png")} alt="Delegates selfie" draggable={false} />
        <img className="mun-hero-grid__flag" src={mun("MUN5.png")} alt="United Nations flag block" draggable={false} />
      </section>

      <section className="mun-documents" aria-label="Position papers and clauses">
        <div className="mun-documents__strip">
          {documents.map((document) => (
            <img key={document} src={mun(document)} alt="MUN position paper and clauses" draggable={false} />
          ))}
        </div>
        <p>The work is something I am so incredibly proud of. I took it seriously and it paid off.</p>
      </section>

      <GavelReveal />
      <PhotoGallery />
      <GoldStars className="mun-stars--bottom" />
    </main>
  );
}
