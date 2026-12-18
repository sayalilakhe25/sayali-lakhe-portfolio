import { Award, Cloud, Sparkles } from 'lucide-react';
import { CertificationItem } from '../data/portfolio';

interface IssuerEmblemProps {
  badge: CertificationItem['issuerBadge'];
  size?: 'sm' | 'md';
}

export function IssuerEmblem({ badge, size = 'sm' }: IssuerEmblemProps) {
  const boxClass =
    size === 'sm' ? 'h-8 w-8 rounded-lg text-[10px]' : 'h-10 w-10 rounded-xl text-[11px]';

  if (badge === 'ibm') {
    return (
      <div
        className={`${boxClass} shrink-0 flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--pill-bg)] font-mono-tech font-semibold tracking-wider text-[var(--accent-water)]`}
        aria-hidden="true"
      >
        IBM
      </div>
    );
  }

  if (badge === 'aws') {
    return (
      <div
        className={`${boxClass} shrink-0 flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--pill-bg)] text-[var(--accent-cyan)]`}
        aria-hidden="true"
      >
        <Cloud className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
      </div>
    );
  }

  if (badge === 'coursera') {
    return (
      <div
        className={`${boxClass} shrink-0 flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--pill-bg)] text-[var(--accent-water)]`}
        aria-hidden="true"
      >
        <Sparkles className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
      </div>
    );
  }

  if (badge === 'cisco') {
    return (
      <div
        className={`${
          size === 'sm' ? 'h-8 w-8 rounded-lg text-[8px]' : 'h-10 w-10 rounded-xl text-[9px]'
        } shrink-0 flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--pill-bg)] font-mono-tech font-semibold tracking-wider text-[var(--accent-cyan)]`}
        aria-hidden="true"
      >
        CISCO
      </div>
    );
  }

  return (
    <div
      className={`${boxClass} shrink-0 flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--pill-bg)] text-[var(--accent-water)]`}
      aria-hidden="true"
    >
      <Award className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
    </div>
  );
}
