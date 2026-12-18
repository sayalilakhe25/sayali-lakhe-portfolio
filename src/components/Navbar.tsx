import { useState } from 'react';
import { FileText, Menu, Moon, Sun, Waves, X } from 'lucide-react';
import { NAV_LINKS, PROFILE, RESUME_URL } from '../data/portfolio';
import { PondTheme } from '../hooks/useTheme';

interface NavbarProps {
  activeSection: string;
  theme: PondTheme;
  onToggleTheme: () => void;
  calmWater: boolean;
  onToggleCalmWater: () => void;
}

export function Navbar({
  activeSection,
  theme,
  onToggleTheme,
  calmWater,
  onToggleCalmWater,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-40 h-16 border-b border-[var(--border-hairline)] backdrop-blur-md transition-colors duration-300"
      style={{ backgroundColor: 'var(--nav-bg)' }}
    >
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left Brand */}
        <a
          href="#hero"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Sayali Lakhe — Back to top"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] font-display text-xs font-semibold tracking-wider text-[var(--accent-water)] transition-transform duration-300 group-hover:scale-105">
            {PROFILE.initials}
          </span>
          <span className="font-mono-tech text-xs font-medium tracking-[0.18em] uppercase text-[var(--text-primary)]">
            {PROFILE.name}
          </span>
        </a>

        {/* Center Navigation (Desktop) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`relative px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 rounded-full ${
                  isActive
                    ? 'text-[var(--accent-water)] bg-[var(--pill-bg)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleCalmWater}
            title={calmWater ? 'Enable interactive pond ripples' : 'Pause pond ripples (Calm Water)'}
            aria-label={calmWater ? 'Enable interactive pond ripples' : 'Pause pond ripples'}
            className={`hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
              calmWater
                ? 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                : 'border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Waves className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} pond theme`}
            title={`Switch to ${theme === 'dark' ? 'Morning Pond (Light)' : 'Deep Pond (Dark)'}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--cta-bg)] px-4 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <FileText className="h-3.5 w-3.5" />
            Resume
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden border-b border-[var(--border-hairline)] px-4 py-4 backdrop-blur-lg"
          style={{ backgroundColor: 'var(--bg-surface-solid)' }}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={handleLinkClick}
                  className={`rounded-lg px-3 py-2 font-mono-tech text-xs uppercase tracking-[0.14em] transition-colors ${
                    isActive
                      ? 'bg-[var(--pill-bg)] text-[var(--accent-water)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
              <button
                type="button"
                onClick={onToggleCalmWater}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
              >
                <Waves className="h-3.5 w-3.5 text-[var(--accent-water)]" />
                {calmWater ? 'Calm Water' : 'Ripples On'}
              </button>
              <a
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)]"
              >
                <FileText className="h-3.5 w-3.5" />
                Resume
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
