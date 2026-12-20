import { ArrowDown, ArrowUpRight, Briefcase, Award, ChevronDown, Mail, Linkedin, Github } from 'lucide-react';
import {
  CERTIFICATIONS,
  EXPERIENCES,
  HERO_METRICS,
  PROFILE,
} from '../data/portfolio';
import { IssuerEmblem } from './IssuerEmblem';
import { MagneticAnchor } from './MagneticAnchor';

interface HeroSectionProps {
  onSelectExperience: (id: string) => void;
  onSelectCertification: (id: string) => void;
}

export function HeroSection({
  onSelectExperience,
  onSelectCertification,
}: HeroSectionProps) {
  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] flex flex-col justify-between pt-24 sm:pt-28 pb-6 px-4 sm:px-6 lg:px-10"
    >
      <div className="my-auto mx-auto w-full max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-center">
          {/* LEFT COLUMN: Identity, Introduction & Primary Actions */}
          <div className="lg:col-span-5 flex flex-col items-start">
            {/* Status Pill */}
            <div className="mb-5">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-4 py-2 transition-all duration-200 hover:border-[var(--accent-water)] hover:shadow-[0_0_24px_-4px_rgba(79,209,197,0.5)]">
                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent-water)] opacity-55"
                  />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent-water)] brightness-125 shadow-[0_0_10px_2px_rgba(79,209,197,0.95),0_0_22px_5px_rgba(56,189,248,0.55)]" />
                </span>
                <span className="font-mono-tech text-xs sm:text-[13px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                  Open to Work &amp; Internships
                </span>
              </div>
            </div>

            {/* Name & Title */}
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] xl:text-[5.25rem] 2xl:text-[5.75rem] font-bold tracking-tight leading-[0.98] text-[var(--text-primary)]">
              {PROFILE.name}
            </h1>
            <p className="mt-3 font-display text-lg sm:text-xl xl:text-[1.35rem] font-medium leading-snug text-[var(--accent-water)]">
              {PROFILE.title}
            </p>

            {/* Concise Introduction */}
            <p className="mt-4 max-w-lg text-base sm:text-[17px] leading-relaxed text-[var(--text-secondary)] [text-wrap:balance]">
              {PROFILE.intro}
            </p>

            {/* Verified Highlight Strip */}
            <div className="mt-6 grid grid-cols-2 gap-3.5 w-full max-w-xl">
              {HERO_METRICS.map((item) => (
                <div
                  key={item.label}
                  className="hero-metric-card rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-surface-hover)]"
                  title={item.detail}
                >
                  <span className="block font-mono-tech text-sm font-medium text-[var(--text-primary)]">
                    {item.label}
                  </span>
                  <span className="block text-xs text-[var(--text-muted)]">
                    {item.detail}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <MagneticAnchor
                href="#projects"
                data-magnetic-hero="portfolio"
                maxX={5.5}
                maxY={4}
                strength={0.16}
                hoverScale={1.015}
                innerClassName="gap-2"
                className="inline-flex items-center rounded-full bg-[var(--cta-bg)] px-6 py-3.5 font-mono-tech text-xs sm:text-[13px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)]"
              >
                View Portfolio
                <ArrowUpRight className="h-4 w-4" />
              </MagneticAnchor>

              <MagneticAnchor
                href="#contact"
                data-magnetic-hero="contact"
                maxX={5.5}
                maxY={4}
                strength={0.16}
                hoverScale={1.015}
                innerClassName="gap-2"
                className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-3.5 font-mono-tech text-xs sm:text-[13px] font-medium uppercase tracking-[0.12em] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] hover:border-[var(--accent-water)]"
              >
                Contact
              </MagneticAnchor>

              <div className="flex items-center gap-2.5 pl-0.5">
                <MagneticAnchor
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Sayali Lakhe LinkedIn profile"
                  title="LinkedIn"
                  data-magnetic-hero="linkedin"
                  maxX={4.5}
                  maxY={4.5}
                  strength={0.20}
                  hoverScale={1.04}
                  sheenRadius={46}
                  sheenAlpha={0.20}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-water)] hover:text-[var(--accent-water)]"
                >
                  <Linkedin className="h-5 w-5" />
                </MagneticAnchor>
                <MagneticAnchor
                  href={`mailto:${PROFILE.email}`}
                  aria-label="Email Sayali Lakhe"
                  title={PROFILE.email}
                  data-magnetic-hero="mail"
                  maxX={4.5}
                  maxY={4.5}
                  strength={0.20}
                  hoverScale={1.04}
                  sheenRadius={46}
                  sheenAlpha={0.20}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-water)] hover:text-[var(--accent-water)]"
                >
                  <Mail className="h-5 w-5" />
                </MagneticAnchor>
                <MagneticAnchor
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Sayali Lakhe GitHub profile"
                  title="GitHub"
                  data-magnetic-hero="github"
                  maxX={4.5}
                  maxY={4.5}
                  strength={0.20}
                  hoverScale={1.04}
                  sheenRadius={46}
                  sheenAlpha={0.20}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-water)] hover:text-[var(--accent-water)]"
                >
                  <Github className="h-5 w-5" />
                </MagneticAnchor>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Prominent EXPERIENCE + CERTIFICATIONS Cards (Side-by-Side on md+) */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-6 items-stretch">
            {/* EXPERIENCE CARD */}
            <section
              aria-label="Experience highlights"
              className="pond-panel hero-box-light relative overflow-hidden rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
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

            {/* CERTIFICATIONS CARD */}
            <section
              aria-label="Certifications showcase"
              className="pond-panel hero-box-light relative overflow-hidden rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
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
          </div>
        </div>
      </div>

      {/* Pond-Themed Animated Scroll Cue */}
      <div className="flex flex-col items-center mt-6">
        <a
          href="#about"
          className="group inline-flex flex-col items-center gap-2 focus:outline-none"
        >
          <span className="relative flex h-10 w-6 items-start justify-center rounded-full border border-[var(--accent-water)]/60 bg-[var(--bg-surface)] pt-2 shadow-[0_0_24px_-4px_rgba(79,209,197,0.4)] transition-all duration-300 group-hover:border-[var(--accent-water)] group-hover:shadow-[0_0_28px_-2px_rgba(79,209,197,0.65)]">
            <span
              aria-hidden="true"
              className="animate-scroll-ripple pointer-events-none absolute -inset-1.5 rounded-full border border-[var(--accent-water)]/40"
            />
            <span
              aria-hidden="true"
              className="animate-scroll-drop h-2 w-1 rounded-full bg-[var(--accent-water)] shadow-[0_0_8px_var(--accent-water)]"
            />
          </span>

          <span className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[var(--accent-water)]/50"
            />
            <span className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--accent-water)]">
              Scroll to explore
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[var(--accent-water)]/50"
            />
          </span>

          <span aria-hidden="true" className="flex flex-col items-center -space-y-2.5 text-[var(--accent-water)]">
            <ChevronDown className="h-4 w-4 animate-scroll-chevron" />
            <ChevronDown className="h-4 w-4 animate-scroll-chevron-delay" />
          </span>
        </a>
      </div>
    </section>
  );
}
