import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Github, Layers, X } from 'lucide-react';
import { PROJECTS, ProjectCategory, ProjectItem } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Web & Client',
  'Full-Stack',
  'Hackathons & AI',
];

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filteredProjects =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="projects"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <Reveal>
          <SectionHeader
            index="03"
            eyebrow="Projects"
            title="Things I've built."
            subtitle="Client sites, e-commerce work, freelance apps, and hackathon projects."
          />
        </Reveal>

        {/* Category Filter Pills */}
        <Reveal>
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="mb-8 flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-all duration-200 border ${
                    isSelected
                      ? 'border-[var(--border-strong)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project, idx) => (
            <Reveal key={project.id} delayMs={idx * 70}>
              <article className="pond-panel group h-full rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--accent-water)]">
                      <Layers className="h-3 w-3" />
                      {project.category}
                    </span>
                    <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                      {project.period}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-1 font-mono-tech text-xs text-[var(--text-secondary)]">
                    {project.subtitle}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {project.summary}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                  <span className="font-mono-tech text-[11px] text-[var(--accent-water)]">
                    {project.outcomeBadge}
                  </span>

                  <div className="flex items-center gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${project.title} on GitHub`}
                        title="View repository on GitHub"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-water)]"
                      >
                        <Github className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:bg-[var(--cta-bg)] hover:text-[var(--cta-text)]"
                    >
                      View Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="pond-panel relative w-full max-w-2xl rounded-2xl p-6 sm:p-8"
            style={{ backgroundColor: 'var(--bg-surface-solid)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
              className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--accent-water)]">
              {selectedProject.category} · {selectedProject.period}
            </span>

            <h3
              id="project-modal-title"
              className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] pr-8"
            >
              {selectedProject.title}
            </h3>
            <p className="mt-1 font-mono-tech text-xs text-[var(--text-secondary)]">
              {selectedProject.subtitle}
            </p>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              {selectedProject.summary}
            </p>

            <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
              <h4 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[var(--text-primary)]">
                What I Did
              </h4>
              <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-secondary)]">
                {selectedProject.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-water)]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {selectedProject.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--pill-bg)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--accent-water)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              {selectedProject.githubUrl && (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--accent-water)] hover:text-[var(--accent-water)]"
                >
                  <Github className="h-3.5 w-3.5" />
                  View on GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
