import { ArrowDown, ArrowUpRight, Award, Briefcase } from 'lucide-react';
import { CERTIFICATIONS, EXPERIENCES } from '../data/portfolio';
import { fastScrollToHash } from '../utils/fastScroll';
import { IssuerEmblem } from './IssuerEmblem';
import { Reveal } from './Reveal';

interface HighlightsOverviewSectionProps {
  onSelectExperience: (id: string) => void;
  onSelectCertification: (id: string) => void;
}

export function HighlightsOverviewSection({
  onSelectExperience,
  onSelectCertification,
}: HighlightsOverviewSectionProps) {
  const scrollToSection = (sectionId: string) => {
    if (!fastScrollToHash(`#${sectionId}`)) {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="highlights"
      aria-label="Experience and certifications overview"
      className="relative pt-16 sm:pt-20 pb-4 px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-stretch">
          {/* EXPERIENCE CARD */}
          <Reveal className="lg:col-span-7 flex">
            <section
              aria-label="Experience highlights"
              className="pond-panel hero-box-light relative overflow-hidden w-full rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
            >
              {/* Subtle top caustic hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-water)]/60 to-transparent"
              />

              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
                  <div className="min-w-0 flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)]">
                      <Briefcase className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-mono-tech text-sm sm:text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                        Experience
                      </h2>
                      <p className="font-mono-tech text-xs text-[var(--text-muted)]">
                        04 Roles
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('experience')}
                    className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-water)]"
                  >
                    Details
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </div>

                {/* Career Timeline List */}
                <ol className="relative mt-5 space-y-3.5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[1px] before:bg-[var(--border-hairline)]">
                  {EXPERIENCES.map((exp) => (
                    <li key={exp.id} className="relative pl-6">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectExperience(exp.id);
                          scrollToSection('experience');
                        }}
                        className="group w-full text-left rounded-xl border border-transparent p-2.5 -m-1 transition-all duration-200 hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface-hover)]"
                      >
                        {/* Timeline Node */}
                        <span
                          aria-hidden="true"
                          className="absolute left-[3px] top-3.5 h-2.5 w-2.5 rounded-full border border-[var(--accent-water)] bg-[var(--bg-pond)] transition-all duration-200 group-hover:scale-125 group-hover:bg-[var(--accent-water)]"
                        />

                        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                          <span className="font-display text-base sm:text-[17px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                            {exp.role}
                          </span>
                          <span className="font-mono-tech text-xs text-[var(--accent-water)] shrink-0">
                            {exp.date}
                          </span>
                        </div>

                        <p className="font-mono-tech text-[13px] text-[var(--text-secondary)]">
                          {exp.organization}
                        </p>
                        <p className="mt-0.5 text-[13px] leading-snug text-[var(--text-muted)] line-clamp-1">
                          {exp.heroSummary}
                        </p>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </Reveal>

          {/* CERTIFICATIONS CARD */}
          <Reveal delayMs={90} className="lg:col-span-5 flex">
            <section
              aria-label="Certifications showcase"
              className="pond-panel hero-box-light relative overflow-hidden w-full rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-cyan)]/60 to-transparent"
              />

              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
                  <div className="min-w-0 flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-cyan)]">
                      <Award className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-mono-tech text-sm sm:text-[15px] font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                        Certifications
                      </h2>
                      <p className="font-mono-tech text-xs text-[var(--text-muted)]">
                        06 Credentials
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('certifications')}
                    className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-cyan)]"
                  >
                    All
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </div>

                {/* Minimal Interactive Certification Badges */}
                <div className="mt-5 grid grid-cols-1 gap-3">
                  {CERTIFICATIONS.slice(0, 4).map((cert) => (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => {
                        onSelectCertification(cert.id);
                        scrollToSection('certifications');
                      }}
                      className="group flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)]/60 p-3.5 sm:p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:shadow-[0_0_20px_-6px_rgba(79,209,197,0.35)]"
                    >
                      <IssuerEmblem badge={cert.issuerBadge} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <span className="font-display text-[15px] font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                            {cert.title}
                          </span>
                          <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100 group-hover:text-[var(--accent-water)]" />
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono-tech text-xs text-[var(--text-secondary)]">
                            {cert.issuer}
                          </span>
                          <span className="text-[var(--text-muted)]">·</span>
                          <span className="font-mono-tech text-xs text-[var(--accent-water)]">
                            {cert.category}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
