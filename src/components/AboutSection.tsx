import { Trophy, Code2, Cpu, GraduationCap, MapPin } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const HIGHLIGHTS = [
  {
    icon: GraduationCap,
    label: 'Education',
    value: 'B.E. Computer Engineering',
    detail: 'Savitribai Phule Pune University (2024–2028)',
  },
  {
    icon: Trophy,
    label: 'Hackathons',
    value: '2nd Runner-Up · Breakpoint 2026',
    detail: 'Out of 1,500+ participants · 7 hackathons so far',
  },
  {
    icon: Cpu,
    label: 'Startups & Pitching',
    value: 'Top 10 · Eureka! IIT Bombay',
    detail: 'College-level selection & DYPCOEI Incubation Centre',
  },
  {
    icon: Code2,
    label: 'What I Build',
    value: 'Web Apps, Java & AI',
    detail: 'Client websites, freelance apps & AI projects',
  },
];

const QUICK_STATS = [
  { value: '07', label: 'Hackathons' },
  { value: '06', label: 'Projects' },
  { value: '06', label: 'Credentials' },
];

export function AboutSection() {
  return (
    <section id="about" className="relative pt-14 sm:pt-16 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-10 scroll-mt-24">
      <div className="mx-auto max-w-[1440px]">
        <Reveal>
          <SectionHeader
            index="01"
            eyebrow="About Me"
            title="Who I am & what I build."
            subtitle="Computer Engineering undergrad in Pune building web apps, Java software, and AI tools."
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-stretch">
          <Reveal className="lg:col-span-7 flex">
            <div className="pond-panel relative overflow-hidden w-full h-full rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-water)]/60 to-transparent"
              />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[var(--border-hairline)]">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--text-secondary)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--accent-water)]" />
                    {PROFILE.location}
                  </span>
                  <span className="rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-water)]">
                    B.E. 2024 – 2028
                  </span>
                </div>

                <p className="mt-5 font-display text-xl sm:text-[26px] font-semibold leading-snug text-[var(--text-primary)]">
                  {PROFILE.aboutLead}
                </p>
                <p className="mt-4 text-sm sm:text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
                  {PROFILE.aboutDetails}
                </p>
              </div>

              <div>
                <div className="mt-7 grid grid-cols-3 gap-3">
                  {QUICK_STATS.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)]/60 px-4 py-3 transition-colors hover:border-[var(--border-strong)]"
                    >
                      <span className="block font-display text-2xl sm:text-3xl font-bold text-[var(--accent-water)]">
                        {stat.value}
                      </span>
                      <span className="mt-0.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-hairline)] pt-5">
                  <span className="font-mono-tech text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    Focus:
                  </span>
                  {['Problem Solving', 'Applied AI', 'Core Java', 'UI/UX'].map(
                    (pillar) => (
                      <span
                        key={pillar}
                        className="rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3 py-1 font-mono-tech text-[11px] text-[var(--accent-water)] transition-colors hover:border-[var(--accent-water)] hover:text-[var(--text-primary)]"
                      >
                        {pillar}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 h-full">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.label} delayMs={idx * 70} className="h-full">
                  <div className="pond-panel group h-full rounded-2xl p-4 sm:p-5 flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-surface-hover)]">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)] transition-all duration-200 group-hover:border-[var(--accent-water)] group-hover:shadow-[0_0_16px_-4px_rgba(79,209,197,0.45)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-water)]/85">
                        {item.label}
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                        {item.value}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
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
