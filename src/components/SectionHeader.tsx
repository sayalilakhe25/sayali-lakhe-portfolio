interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function SectionHeader({ index, eyebrow, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-[var(--border-hairline)] pb-6">
      <div>
        <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.18em] text-[var(--accent-water)]">
          <span>{index}</span>
          <span className="text-[var(--text-muted)]">//</span>
          <span>{eyebrow}</span>
        </div>
        <h2 className="lightable-heading cursor-default mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
      </div>
      {subtitle && (
        <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)] md:text-right">
          {subtitle}
        </p>
      )}
    </div>
  );
}
