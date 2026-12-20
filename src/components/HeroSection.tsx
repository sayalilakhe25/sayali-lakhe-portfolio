import { ArrowUpRight, ChevronDown, Mail, Linkedin, Github } from 'lucide-react';
import { HERO_METRICS, PROFILE } from '../data/portfolio';
import { MagneticAnchor } from './MagneticAnchor';

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-[100svh] flex flex-col justify-between pt-24 sm:pt-28 pb-6 px-4 sm:px-6 lg:px-10"
    >
      <div className="my-auto mx-auto w-full max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-center">
          {/* LEFT COLUMN: Identity, Introduction & Primary Actions (Right side intentionally open for ocean scene) */}
          <div className="lg:col-span-6 flex flex-col items-start">
            {/* Name & Title */}
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] xl:text-[5.5rem] 2xl:text-[6rem] font-bold tracking-tight leading-[0.98] text-[var(--text-primary)]">
              {PROFILE.name}
            </h1>
            <p className="mt-3 font-display text-lg sm:text-xl xl:text-[1.4rem] font-medium leading-snug text-[var(--accent-water)]">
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

          {/* RIGHT COLUMN: Open ocean showcase space */}
          <div className="hidden lg:block lg:col-span-6" aria-hidden="true" />
        </div>
      </div>

      {/* Pond-Themed Animated Scroll Cue */}
      <div className="flex flex-col items-center mt-6">
        <a
          href="#highlights"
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
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--accent-water)]">
              Scroll to explore
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[var(--accent-water)]/50"
            />
          </span>

          <span className="flex flex-col items-center -space-y-2.5 text-[var(--accent-water)]">
            <ChevronDown className="animate-scroll-chevron h-4 w-4" />
            <ChevronDown className="animate-scroll-chevron-delay h-4 w-4 opacity-70" />
          </span>
        </a>
      </div>
    </section>
  );
}
