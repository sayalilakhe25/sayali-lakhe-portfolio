import { ArrowUp, Waves } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface FooterProps {
  calmWater: boolean;
  onToggleCalmWater: () => void;
}

export function Footer({ calmWater, onToggleCalmWater }: FooterProps) {
  return (
    <footer
      className="relative border-t border-[var(--border-hairline)] backdrop-blur-md py-12 sm:py-14 px-4 sm:px-6 lg:px-10"
      style={{ backgroundColor: 'var(--nav-bg)' }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {PROFILE.name}
          </span>
          <span className="text-[var(--text-muted)]">·</span>
          <span className="font-mono-tech text-xs sm:text-sm text-[var(--text-secondary)]">
            {PROFILE.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={onToggleCalmWater}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-2.5 font-mono-tech text-xs uppercase tracking-wider text-[var(--text-secondary)] hover:border-[var(--accent-water)] hover:text-[var(--accent-water)] transition-colors"
          >
            <Waves className="h-4 w-4 text-[var(--accent-water)]" />
            {calmWater ? 'Calm Water Mode' : 'Interactive Pond'}
          </button>

          <a
            href="#hero"
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-2.5 font-mono-tech text-xs uppercase tracking-wider text-[var(--text-secondary)] hover:border-[var(--accent-water)] hover:text-[var(--text-primary)] transition-colors"
          >
            Top
            <ArrowUp className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
