import { useEffect, useState } from "react";
import { GoldStars, TopBar } from "../components/ProjectChrome";

type JournalMedia = {
  file: string;
  alt: string;
};

const basePath = "/philosophy-of-meaning";
const clipPath = "Digital Journal Clips";

const journalClips: JournalMedia[] = [
  { file: "Church.mp4", alt: "Church memory from the digital journal" },
  { file: "Claires Birthday.mp4", alt: "Claire's birthday memory from the digital journal" },
  { file: "Forest Pan.mp4", alt: "Forest panorama from the digital journal" },
  { file: "Forest Sun shine.mp4", alt: "Sunlight in the forest from the digital journal" },
  { file: "Forest Sun.mp4", alt: "Forest sun from the digital journal" },
  { file: "Forest Sunset Tree.mp4", alt: "Forest sunset tree from the digital journal" },
  { file: "Forest dogs.mp4", alt: "Dogs in the forest from the digital journal" },
  { file: "Forest pan lampa.mp4", alt: "Forest pan with lamppost from the digital journal" },
  { file: "Forest planes.mp4", alt: "Planes over the forest from the digital journal" },
  { file: "Forest sunset.mp4", alt: "Forest sunset from the digital journal" },
  { file: "Forest walking.mp4", alt: "Walking through the forest from the digital journal" },
  { file: "IMG_1426.mp4", alt: "Personal journal clip 1426" },
  { file: "IMG_9136.png", alt: "Still image from the digital journal" },
  { file: "IMG_9595.mp4", alt: "Personal journal clip 9595" },
  { file: "IMG_9670.png", alt: "Still image from the digital journal" },
  { file: "Jago & Vic.mp4", alt: "Jago and Vic from the digital journal" },
  { file: "Jago Young.mp4", alt: "Young Jago from the digital journal" },
  { file: "Loyle carner.mp4", alt: "Loyle Carner memory from the digital journal" },
  { file: "New Years.mp4", alt: "New Year's memory from the digital journal" },
  { file: "Power Cut.mp4", alt: "Power cut memory from the digital journal" },
  { file: "Ski Lift.mp4", alt: "Ski lift memory from the digital journal" },
  { file: "Sunrise.mp4", alt: "Sunrise from the digital journal" },
  { file: "Trees.mp4", alt: "Trees from the digital journal" },
  { file: "Tulsi.mp4", alt: "Tulsi from the digital journal" },
  { file: "ssstik.io_1777658998005.mp4", alt: "Digital journal video clip" },
  { file: "ssstik.io_1777659043004.mp4", alt: "Digital journal video clip" },
];

function assetPath(...segments: string[]) {
  return [basePath, ...segments.map((segment) => encodeURIComponent(segment))].join("/");
}

function isVideo(file: string) {
  return /\.(mov|mp4)$/i.test(file);
}

function JournalVideo({
  src,
  className = "",
  soundEnabled = false,
  label = "Muted looping journal video",
}: {
  src: string;
  className?: string;
  soundEnabled?: boolean;
  label?: string;
}) {
  return (
    <video
      className={className}
      src={src}
      autoPlay
      loop
      muted={!soundEnabled}
      playsInline
      preload="metadata"
      aria-label={label}
    />
  );
}

function JournalMediaTile({ clip, onFocusVideo }: { clip: JournalMedia; onFocusVideo: (clip: JournalMedia) => void }) {
  const src = assetPath(clipPath, clip.file);

  if (isVideo(clip.file)) {
    return (
      <button className="philosophy-gallery__button" type="button" onClick={() => onFocusVideo(clip)} aria-label={`Focus ${clip.alt}`}>
        <JournalVideo src={src} label={clip.alt} />
      </button>
    );
  }

  return <img src={src} alt={clip.alt} draggable={false} loading="lazy" />;
}

export function PhilosophyOfMeaningPage() {
  const [focusedVideo, setFocusedVideo] = useState<JournalMedia | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const heroVideo: JournalMedia = { file: "Digital Journal.mp4", alt: "Digital Journal hero video" };

  const closeFocus = () => {
    setFocusedVideo(null);
    setSoundEnabled(false);
  };

  useEffect(() => {
    if (!focusedVideo) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFocus();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusedVideo]);

  return (
    <main className="mun-page philosophy-page">
      <TopBar />

      <section className="mun-intro philosophy-intro">
        <h1>PHILOSOPHY OF MEANING</h1>
        <p>
          My meaning-making is a reflection on identity, memory and the moments that quietly build a life. This
          project gathers writing, digital journaling and personal footage into a record of what has mattered.
        </p>
      </section>

      <p className="philosophy-proud">
        I am so <strong>proud</strong> of my writing
        <br />
        this term
      </p>

      <section className="philosophy-hero" aria-label="Digital Journal hero video">
        <button className="philosophy-hero__button" type="button" onClick={() => setFocusedVideo(heroVideo)} aria-label="Focus Digital Journal video">
          <JournalVideo src={assetPath("Digital Journal.mp4")} className="philosophy-hero__video" label={heroVideo.alt} />
        </button>
      </section>

      <section className="philosophy-gallery" aria-label="Digital Journal clips">
        {journalClips.map((clip) => (
          <div className="philosophy-gallery__item" key={clip.file}>
            <JournalMediaTile clip={clip} onFocusVideo={setFocusedVideo} />
          </div>
        ))}
      </section>

      <GoldStars className="mun-stars--bottom" />

      {focusedVideo ? (
        <div className="research-focus philosophy-focus" role="dialog" aria-modal="true" aria-label={focusedVideo.alt} onClick={closeFocus}>
          <div className="research-focus__media" onClick={(event) => event.stopPropagation()}>
            <JournalVideo
              src={focusedVideo.file === "Digital Journal.mp4" ? assetPath(focusedVideo.file) : assetPath(clipPath, focusedVideo.file)}
              soundEnabled={soundEnabled}
              label={focusedVideo.alt}
            />
            <button
              className="research-focus__sound"
              type="button"
              onClick={() => setSoundEnabled((enabled) => !enabled)}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? "Sound on" : "Turn sound on"}
            </button>
            <button className="research-focus__close" type="button" onClick={closeFocus} aria-label="Close focused video">
              Close
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
