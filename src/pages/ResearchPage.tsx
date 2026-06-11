import { useEffect, useRef, useState } from "react";
import { GoldStars, TopBar } from "../components/ProjectChrome";

type ResearchMedia = {
  file: string;
  alt: string;
  kind: "image" | "video";
};

const researchPath = (file: string) => `/research/${encodeURIComponent(file)}`;

const researchMedia: ResearchMedia[] = [
  { file: "research1.mp4", alt: "Research inspiration video 1", kind: "video" },
  { file: "research2.mp4", alt: "Research inspiration video 2", kind: "video" },
  { file: "research3.mp4", alt: "Research inspiration video 3", kind: "video" },
  { file: "research4.mp4", alt: "Research inspiration video 4", kind: "video" },
  { file: "research5.mp4", alt: "Research inspiration video 5", kind: "video" },
  { file: "research6.mp4", alt: "Research inspiration video 6", kind: "video" },
  { file: "research7.mp4", alt: "Research inspiration video 7", kind: "video" },
  { file: "research8.mp4", alt: "Research inspiration video 8", kind: "video" },
  { file: "research9.mp4", alt: "Research inspiration video 9", kind: "video" },
  { file: "research10.mp4", alt: "Research inspiration video 10", kind: "video" },
  { file: "research11.mp4", alt: "Research inspiration video 11", kind: "video" },
  { file: "research12.mp4", alt: "Research inspiration video 12", kind: "video" },
  { file: "research13.mp4", alt: "Research inspiration video 13", kind: "video" },
  { file: "research14.mp4", alt: "Research inspiration video 14", kind: "video" },
  { file: "research15.mp4", alt: "Research inspiration video 15", kind: "video" },
  { file: "research16.mp4", alt: "Research inspiration video 16", kind: "video" },
  { file: "research17.mp4", alt: "Research inspiration video 17", kind: "video" },
  { file: "research18.mp4", alt: "Research inspiration video 18", kind: "video" },
  { file: "research19.mp4", alt: "Research inspiration video 19", kind: "video" },
  { file: "research20.mp4", alt: "Research inspiration video 20", kind: "video" },
  { file: "research21.mp4", alt: "Research inspiration video 21", kind: "video" },
  { file: "research22.mp4", alt: "Research inspiration video 22", kind: "video" },
  { file: "research23.mp4", alt: "Research inspiration video 23", kind: "video" },
  { file: "research24.mp4", alt: "Research inspiration video 24", kind: "video" },
  { file: "research25.mp4", alt: "Research inspiration video 25", kind: "video" },
];

function ResearchMediaElement({
  item,
  className = "",
  soundEnabled = false,
  observeVisibility = true,
}: {
  item: ResearchMedia;
  className?: string;
  soundEnabled?: boolean;
  observeVisibility?: boolean;
}) {
  const src = researchPath(item.file);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (item.kind !== "video") return undefined;
    const video = videoRef.current;
    if (!video) return undefined;

    if (!observeVisibility) {
      void video.play();
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play();
        } else {
          video.pause();
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [item.kind, observeVisibility]);

  if (item.kind === "video") {
    return (
      <video
        ref={videoRef}
        className={className}
        src={src}
        autoPlay
        loop
        muted={!soundEnabled}
        playsInline
        preload="metadata"
        aria-label={item.alt}
      />
    );
  }

  return <img className={className} src={src} alt={item.alt} draggable={false} loading="lazy" />;
}

export function ResearchPage() {
  const [focused, setFocused] = useState<ResearchMedia | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const closeFocus = () => {
    setFocused(null);
    setSoundEnabled(false);
  };

  useEffect(() => {
    if (!focused) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFocus();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focused]);

  return (
    <main className="mun-page research-page">
      <TopBar />

      <section className="research-wall" aria-label="Research inspiration wall">
        {researchMedia.map((item) => (
          <button
            className={`research-wall__item research-wall__item--${item.kind}`}
            type="button"
            key={item.file}
            onClick={() => {
              setFocused(item);
              setSoundEnabled(false);
            }}
            aria-label={`Focus ${item.alt}`}
          >
            <ResearchMediaElement item={item} />
          </button>
        ))}
      </section>

      <GoldStars className="mun-stars--bottom research-stars" />

      {focused ? (
        <div className="research-focus" role="dialog" aria-modal="true" aria-label={focused.alt} onClick={closeFocus}>
          <div className="research-focus__media" onClick={(event) => event.stopPropagation()}>
            <ResearchMediaElement item={focused} soundEnabled={soundEnabled} observeVisibility={false} />
            {focused.kind === "video" ? (
              <button
                className="research-focus__sound"
                type="button"
                onClick={() => setSoundEnabled((enabled) => !enabled)}
                aria-pressed={soundEnabled}
              >
                {soundEnabled ? "Sound on" : "Turn sound on"}
              </button>
            ) : null}
            <button className="research-focus__close" type="button" onClick={closeFocus} aria-label="Close focused media">
              Close
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
