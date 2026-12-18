interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function SectionHeader({ index, eyebrow, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-[var(--border-hairline)] pb-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.18em] text-[var(--accent-water)]">
          <span>{index}</span>
          <span className="text-[var(--text-muted)]">//</span>
          <span>{eyebrow}</span>
        </div>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
          {title}
        </h2>
      </div>
      {subtitle && (
        <p className="max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] md:text-right [text-wrap:balance]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
