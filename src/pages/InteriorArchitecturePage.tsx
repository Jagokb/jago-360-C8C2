import { GoldStars, TopBar } from "../components/ProjectChrome";

const interior = (file: string) => `/interior-architecture/${file}`;

function InteriorImage({ file, alt, className = "" }: { file: string; alt: string; className?: string }) {
  return <img className={className} src={interior(file)} alt={alt} draggable={false} />;
}

function DetailGallery() {
  return (
    <section className="ia-detail-gallery" aria-label="Sol Dentro interiors and details">
      <InteriorImage className="ia-detail-gallery__tile" file="Interior Architecture 1.png" alt="Patterned tile floor" />
      <InteriorImage className="ia-detail-gallery__fixture" file="Interior Architecture 2.png" alt="Brass wall fixture" />
      <InteriorImage className="ia-detail-gallery__ceiling" file="Interior Architecture 3.png" alt="Ornate golden ceiling" />
      <InteriorImage className="ia-detail-gallery__bedroom" file="Interior Architecture 5.png" alt="Sol Dentro bedroom" />
      <InteriorImage className="ia-detail-gallery__kitchen" file="Interior Architecture 6.png" alt="Restaurant kitchen" />
      <InteriorImage className="ia-detail-gallery__menu" file="Interior Architecture 7.png" alt="Sol Dentro menu detail" />
    </section>
  );
}

function ModelGrid() {
  const models = ["Model 1.png", "Model 2.png", "Model 3.png", "Model 4.png", "Model 5.png", "Model 6.png"];

  return (
    <section className="ia-model-grid" aria-label="Architectural model renders">
      {models.map((model, index) => (
        <InteriorImage key={model} file={model} alt={`Architectural model render ${index + 1}`} />
      ))}
    </section>
  );
}

export function InteriorArchitecturePage() {
  return (
    <main className="mun-page ia-page">
      <TopBar />

      <section className="mun-intro ia-intro">
        <h1>INTERIOR ARCHITECTURE</h1>
        <p>
          A boutique hotel concept built around atmosphere, restraint and warmth. Sol Dentro explores how a
          restored Barcelona space can feel intimate, textured and quietly luxurious.
        </p>
      </section>

      <section className="ia-logo-section" aria-label="Sol Dentro Barcelona logo">
        <InteriorImage file="Logo 1.png" alt="Sol Dentro Barcelona logo" />
      </section>

      <section className="ia-hero" aria-label="Sol Dentro boutique hotel hero">
        <InteriorImage file="Sol Dentro 1.png" alt="Sol Dentro boutique hotel exterior concept" />
      </section>

      <section className="ia-floorplans" aria-label="Architectural floor plans">
        <div className="ia-floorplans__drawings">
          <InteriorImage file="Floor Plan 1.png" alt="Ground floor architectural plan" />
          <InteriorImage file="Floor Plan 2.png" alt="Upper floor architectural plan" />
        </div>
        <p>
          The building concept is planned from a deep, irregular original shell and organised into quiet hotel
          rooms, service zones and hospitality spaces. The plan balances private retreat with a working
          restaurant, bar, spa and back-of-house flow.
        </p>
      </section>

      <DetailGallery />
      <ModelGrid />

      <section className="ia-quote" aria-label="Sol Dentro quote">
        <InteriorImage file="Sol Dentro Quote.png" alt="Sol Dentro brand quote" />
      </section>

      <section className="ia-workbook" aria-label="Jago and Rosies Cabin workbook">
        <InteriorImage
          file="Jago & Rosie - MICROHOME_Interior Design Workbook 1.png"
          alt="Jago and Rosies Cabin workbook with cabin imagery, solar analysis, personas, materials and technical drawings"
        />
      </section>

      <GoldStars className="mun-stars--bottom" />
    </main>
  );
}
