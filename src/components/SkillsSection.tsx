import { Code, Terminal, Sparkles } from 'lucide-react';
import { SKILL_GROUPS } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const GROUP_ICONS: Record<string, typeof Code> = {
  development: Code,
  tools: Terminal,
  'ai-ecosystem': Sparkles,
};

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px]">
        <Reveal>
          <SectionHeader
            index="04"
            eyebrow="Skills & Tools"
            title="Technical stack & workflow."
            subtitle="Core software engineering skills, development environments, and modern AI coding assistants."
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SKILL_GROUPS.map((group, idx) => {
            const Icon = GROUP_ICONS[group.id] ?? Code;
            return (
              <Reveal key={group.id} delayMs={idx * 80}>
                <div className="pond-panel h-full rounded-2xl p-6 sm:p-7 flex flex-col">
                  <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-hairline)]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {group.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">{group.subtitle}</p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-3 py-1.5 font-mono-tech text-xs text-[var(--text-secondary)] transition-colors duration-200 hover:border-[var(--border-strong)] hover:text-[var(--accent-water)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
