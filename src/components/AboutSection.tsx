import { Trophy, Code2, Cpu, GraduationCap } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const HIGHLIGHTS = [
  {
    icon: GraduationCap,
    label: 'Academic Background',
    value: 'B.E. Computer Engineering',
    detail: 'Savitribai Phule Pune University (2024–2028)',
  },
  {
    icon: Trophy,
    label: 'Hackathon Recognition',
    value: '2nd Runner-Up · Breakpoint 2026',
    detail: 'Placed among 1,500+ participants · 7 hackathons total',
  },
  {
    icon: Cpu,
    label: 'Innovation & Incubation',
    value: 'Top 10 · Eureka! IIT Bombay',
    detail: 'College-level selection & DYPCOEI Incubation contributor',
  },
  {
    icon: Code2,
    label: 'Engineering Focus',
    value: 'AI Workflows & Full-Stack Web',
    detail: 'Core Java, responsive web builds & client applications',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-16">
      <div className="mx-auto max-w-[1360px]">
        <Reveal>
          <SectionHeader
            index="01"
            eyebrow="About Me"
            title="Engineering with calm precision."
            subtitle="Grounded in Computer Engineering fundamentals, applied AI workflows, and shipping real-world web software."
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <Reveal className="lg:col-span-7 pond-panel rounded-2xl p-6 sm:p-8">
            <p className="font-display text-xl sm:text-2xl font-medium leading-snug text-[var(--text-primary)]">
              {PROFILE.aboutLead}
            </p>
            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              {PROFILE.aboutDetails}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-5">
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Core Pillars:
              </span>
              {['Problem Solving', 'Applied AI', 'Clean OOP', 'Responsive UI/UX'].map(
                (pillar) => (
                  <span
                    key={pillar}
                    className="rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3 py-1 font-mono-tech text-[11px] text-[var(--accent-water)]"
                  >
                    {pillar}
                  </span>
                )
              )}
            </div>
          </Reveal>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.label} delayMs={idx * 70}>
                  <div className="pond-panel rounded-2xl p-4 sm:p-5 flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="font-mono-tech text-[10px] uppercase tracking-[0.15em] text-[var(--text-muted)]">
                        {item.label}
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-semibold text-[var(--text-primary)]">
                        {item.value}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
