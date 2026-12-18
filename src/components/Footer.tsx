import { ArrowUp, Waves } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface FooterProps {
  calmWater: boolean;
  onToggleCalmWater: () => void;
}

export function Footer({ calmWater, onToggleCalmWater }: FooterProps) {
  return (
    <footer className="relative border-t border-[var(--border-hairline)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1360px] flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {PROFILE.name}
          </span>
          <span className="text-[var(--text-muted)]">·</span>
          <span className="font-mono-tech text-xs text-[var(--text-muted)]">
            {PROFILE.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleCalmWater}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent-water)] transition-colors"
          >
            <Waves className="h-3.5 w-3.5 text-[var(--accent-water)]" />
            {calmWater ? 'Calm Water Mode' : 'Interactive Pond'}
          </button>

          <a
            href="#hero"
            aria-label="Back to top"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
          >
            Top
            <ArrowUp className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
