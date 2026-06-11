/**
 * SINGLE SOURCE OF TRUTH
 * ----------------------
 * This one array drives BOTH the grid view and the index view.
 * Editing an entry here (title, year, category, image, or gallery)
 * automatically updates everything downstream.
 *
 * - `image`    : the exact file path used as the project's primary card / index hover image
 * - `gallery`  : optional extra images that belong to the same project. These feed the
 *                infinite grid's image pool so it has enough variety to feel endless,
 *                while the index always shows the primary `image`.
 *
 * All image paths point at files copied verbatim into /public/projects.
 */

export interface Project {
  id: string;
  /** Primary image — used in the index hover preview and as the project's main grid card. */
  image: string;
  title: string;
  year: string;
  category: string;
  route?: string;
  /** Additional images belonging to this project (optional). */
  gallery?: string[];
}

export const projects: Project[] = [
  {
    id: "mun-bfis",
    title: "MUN BFIS",
    year: "2026",
    category: "Learning to Be / Think / Learn / Relate / Act",
    image: "/projects/MUN-1.png",
    route: "/mun",
    gallery: ["/projects/MUN-3.png"],
  },
  {
    id: "bimun-esade",
    title: "BIMUN ESADE",
    year: "2026",
    category: "Learning to Be / Think / Learn / Relate / Act",
    image: "/projects/MUN.png",
    route: "/mun",
    gallery: ["/projects/MUN-2.png"],
  },
  {
    id: "interior-architecture",
    title: "Interior Architecture",
    year: "2026",
    category: "Learning to Think / Learn / Act",
    image: "/projects/Interior Architecture-1.png",
    route: "/interior-architecture",
    gallery: ["/projects/Interior Architecture.png"],
  },
  {
    id: "uxui-spoons",
    title: "UX/UI Spoons",
    year: "2026",
    category: "Learning to Learn / Act",
    image: "/projects/UXUI.png",
  },
  {
    id: "idx",
    title: "IDX",
    year: "2026",
    category: "Learning to Act",
    image: "/projects/IDX.png",
  },
  {
    id: "capstone-new-jago",
    title: "Capstone: For the new Jago",
    year: "2026",
    category: "Learning to Be",
    image: "/projects/Jago.png",
    gallery: [
      "/projects/Jago-1.png",
      "/projects/Jago-2.png",
      "/projects/Jago-3.png",
      "/projects/Jago-4.png",
      "/projects/Jago-5.png",
    ],
  },
  {
    id: "philosophy-of-meaning",
    title: "Philosophy of Meaning",
    year: "2026",
    category: "Learning to Be / Think / Act",
    image: "/projects/Philosophy.png",
    route: "/philosophy-of-meaning",
  },
  {
    id: "truthai",
    title: "TruthAI",
    year: "2026",
    category: "Learning to Be / Think / Learn / Relate / Act",
    image: "/projects/TruthAI.png",
    gallery: ["/projects/TruthAI-1.png"],
  },
  {
    id: "china-travel-guide",
    title: "China Travel Guide",
    year: "2026",
    category: "Learning to Relate",
    image: "/projects/Maya.png",
  },
];

/**
 * A flat pool of cards for the infinite grid. Each pool entry is one image,
 * tagged with the project it belongs to, so the grid can show plenty of
 * variety (18 images) while still tracing every card back to a project.
 */
export interface PoolCard {
  /** Unique key for this specific image card. */
  cardId: string;
  projectId: string;
  image: string;
  title: string;
  year: string;
  category: string;
  route?: string;
}

const projectGridPool: PoolCard[] = projects.flatMap((p) => {
  const images = [p.image, ...(p.gallery ?? [])];
  return images.map((image, i) => ({
    cardId: `${p.id}-${i}`,
    projectId: p.id,
    image,
    title: p.title,
    year: p.year,
    category: p.category,
    route: p.route,
  }));
});

const gridOnlyVisuals: PoolCard[] = Array.from({ length: 12 }, (_, index) => {
  const number = index + 6;
  return {
    cardId: `jago-grid-only-${number}`,
    projectId: `jago-grid-only-${number}`,
    image: `/projects/Jago-${number}.png`,
    title: `Jago visual ${number}`,
    year: "2026",
    category: "Grid visual",
  };
});

export const gridPool: PoolCard[] = [...projectGridPool, ...gridOnlyVisuals];
