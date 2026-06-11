import { GoldStars, TopBar } from "../components/ProjectChrome";

const contact = (file: string) => `/contact/${file}`;

export function ContactPage() {
  return (
    <main className="mun-page contact-page">
      <TopBar />

      <section className="contact-heading" aria-labelledby="contact-title">
        <h1 id="contact-title">CONTACT</h1>
        <p>Always only a call away</p>
      </section>

      <section className="contact-callout" aria-label="Contact message and incoming call">
        <img className="contact-callout__bubble" src={contact("Text.png")} alt="Personal contact message from Jago" draggable={false} />
        <img className="contact-callout__phone" src={contact("Phone.png")} alt="Flip phone showing JAGOS CALLING" draggable={false} />
      </section>

      <h2 className="contact-thanks">THANK YOU</h2>

      <GoldStars className="mun-stars--bottom contact-stars" />
    </main>
  );
}
