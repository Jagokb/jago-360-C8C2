import { useMemo, useState } from "react";
import { projects } from "../data/projects";
import type { Project } from "../data/projects";

export function ProjectIndex() {
  const [activeId, setActiveId] = useState<string>("philosophy-of-meaning");
  const activeProject = useMemo<Project>(
    () => projects.find((project) => project.id === activeId) ?? projects[0],
    [activeId]
  );

  return (
    <section className="project-index" aria-label="Project index">
      <div className="project-index__table">
        <div className="project-index__header" role="row">
          <span>YEAR</span>
          <span>PROJECT</span>
          <span>CATEGORY</span>
        </div>

        <div className="project-index__rows">
          {projects.map((project) => {
            const isActive = project.id === activeId;
            const rowClassName = `project-index__row ${isActive ? "is-active" : ""}`;
            const rowContent = (
              <>
                <span>{project.year}</span>
                <span>{project.title}</span>
                <span>{project.category}</span>
              </>
            );

            if (project.route) {
              return (
                <a
                  key={project.id}
                  href={project.route}
                  className={rowClassName}
                  onMouseEnter={() => setActiveId(project.id)}
                  onFocus={() => setActiveId(project.id)}
                >
                  {rowContent}
                </a>
              );
            }

            return (
              <button
                key={project.id}
                type="button"
                className={rowClassName}
                onMouseEnter={() => setActiveId(project.id)}
                onFocus={() => setActiveId(project.id)}
              >
                {rowContent}
              </button>
            );
          })}
        </div>
      </div>

      <figure className="project-index__preview glass-card">
        <img src={activeProject.image} alt={activeProject.title} draggable={false} />
      </figure>
    </section>
  );
}
