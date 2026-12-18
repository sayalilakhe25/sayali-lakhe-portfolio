import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { EXPERIENCES } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface ExperienceSectionProps {
  highlightedId: string | null;
  onSelectExperience: (id: string) => void;
}

export function ExperienceSection({
  highlightedId,
  onSelectExperience,
}: ExperienceSectionProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(EXPERIENCES.map((e) => [e.id, true]))
  );

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    onSelectExperience(id);
  };

  return (
    <section
      id="experience"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1360px]">
        <Reveal>
          <SectionHeader
            index="02"
            eyebrow="Experience"
            title="Professional timeline & delivery."
            subtitle="Client launches, virtual AI internships, freelance software engineering, and Core Java incubation work."
          />
        </Reveal>

        <div className="relative pl-6 sm:pl-10 space-y-6 before:absolute before:left-[9px] sm:before:left-[15px] before:top-3 before:bottom-3 before:w-[1px] before:bg-[var(--border-hairline)]">
          {EXPERIENCES.map((exp, idx) => {
            const isHighlighted = highlightedId === exp.id;
            const isExpanded = expandedIds[exp.id] ?? true;

            return (
              <Reveal key={exp.id} delayMs={idx * 70}>
                <article
                  id={`exp-${exp.id}`}
                  className={`relative pond-panel rounded-2xl p-5 sm:p-7 transition-all duration-300 ${
                    isHighlighted
                      ? 'border-[var(--accent-water)] ring-1 ring-[var(--accent-water)]/30'
                      : ''
                  }`}
                >
                  {/* Timeline Node */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[22px] sm:-left-[32px] top-7 h-3.5 w-3.5 rounded-full border-2 transition-colors ${
                      isHighlighted
                        ? 'border-[var(--accent-water)] bg-[var(--accent-water)]'
                        : 'border-[var(--accent-water)] bg-[var(--bg-pond)]'
                    }`}
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--accent-water)]">
                          {exp.type}
                        </span>
                        <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                          {exp.date}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                        {exp.role}
                      </h3>
                      <p className="font-mono-tech text-xs sm:text-sm text-[var(--text-secondary)]">
                        {exp.organization}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleExpand(exp.id)}
                      aria-expanded={isExpanded}
                      className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      {isExpanded ? 'Collapse' : 'Details'}
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 border-t border-[var(--border-hairline)] pt-4">
                      <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {exp.bullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-water)]/80"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {exp.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--text-secondary)]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
