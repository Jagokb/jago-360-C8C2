import type { CSSProperties } from "react";

interface ProjectCardProps {
  image: string;
  title: string;
  href?: string;
  className?: string;
  style?: CSSProperties;
}

export function ProjectCard({ image, title, href, className = "", style }: ProjectCardProps) {
  const card = (
    <figure className={`project-card glass-card ${className}`} style={style}>
      <img src={image} alt={title} draggable={false} loading="eager" />
    </figure>
  );

  if (!href) return card;

  return (
    <a className="project-card-link" href={href} aria-label={`Open ${title}`}>
      {card}
    </a>
  );
}
