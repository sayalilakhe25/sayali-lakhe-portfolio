import { BookOpen, GraduationCap } from 'lucide-react';
import { EDUCATION } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function EducationSection() {
  return (
    <section
      id="education"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px]">
        <Reveal>
          <SectionHeader
            index="06"
            eyebrow="Education"
            title="Academic foundation."
            subtitle="Undergraduate engineering studies anchored in core computer science and consistent academic excellence."
          />
        </Reveal>

        <Reveal>
          <div className="pond-panel rounded-2xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)]">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3 py-1 font-mono-tech text-xs text-[var(--accent-water)]">
                    {EDUCATION.period}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  {EDUCATION.degree}
                </h3>
                <p className="mt-1.5 font-mono-tech text-sm text-[var(--text-secondary)]">
                  {EDUCATION.university}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {EDUCATION.campusNote}
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-5">
                  {EDUCATION.focusAreas.map((area) => (
                    <div
                      key={area}
                      className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                    >
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-water)]" />
                      <span>{area}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] pt-6 lg:pt-0 lg:pl-8">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Cumulative GPA
                </span>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[var(--accent-water)]">
                    {EDUCATION.cgpa}
                  </span>
                  <span className="font-mono-tech text-lg text-[var(--text-muted)]">
                    / {EDUCATION.cgpaScale}
                  </span>
                </div>
                <p className="mt-2 font-mono-tech text-xs text-[var(--text-secondary)]">
                  Strong academic consistency across semesters
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
