import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { FileText, Menu, Waves, X } from 'lucide-react';
import { NAV_LINKS, PROFILE, RESUME_URL } from '../data/portfolio';
import { PondTheme } from '../hooks/useTheme';

interface NavbarProps {
  activeSection: string;
  theme: PondTheme;
  onToggleTheme: (origin?: { x: number; y: number }) => void;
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
  const themeBtnRef = useRef<HTMLButtonElement | null>(null);
  const squashTimerRef = useRef<number | null>(null);
  const [squashTick, setSquashTick] = useState(0);
  const [isSquashing, setIsSquashing] = useState(false);

  const resumeRef = useRef<HTMLAnchorElement | null>(null);
  const [mag, setMag] = useState({
    x: 0,
    y: 0,
    active: false,
    glowX: 50,
    glowY: 50,
  });

  useEffect(() => {
    return () => {
      if (squashTimerRef.current !== null) {
        window.clearTimeout(squashTimerRef.current);
      }
    };
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  const handleThemeClick = () => {
    const rect = themeBtnRef.current?.getBoundingClientRect();
    const origin = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : undefined;

    if (squashTimerRef.current !== null) {
      window.clearTimeout(squashTimerRef.current);
    }
    setSquashTick((prev) => prev + 1);
    setIsSquashing(false);
    if (themeBtnRef.current) {
      void themeBtnRef.current.offsetWidth;
    }
    setIsSquashing(true);
    squashTimerRef.current = window.setTimeout(() => {
      setIsSquashing(false);
      squashTimerRef.current = null;
    }, 540);

    onToggleTheme(origin);
  };

  const handleResumePointerMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = resumeRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const x = Math.max(-12, Math.min(12, dx * 0.34));
    const y = Math.max(-8, Math.min(8, dy * 0.38));
    const glowX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const glowY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    setMag({ x, y, active: true, glowX, glowY });
  };

  const handleResumePointerLeave = () => {
    setMag({ x: 0, y: 0, active: false, glowX: 50, glowY: 50 });
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-40 h-20 border-b border-[var(--border-hairline)] transition-colors duration-300"
      style={{ backgroundColor: 'var(--nav-bg)' }}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left Brand */}
        <a
          href="#hero"
          className="group shrink-0 flex items-center focus:outline-none"
          aria-label="Sayali Lakhe — Back to top"
        >
          <span className="font-display text-2xl sm:text-3xl lg:text-[2rem] font-bold tracking-tight leading-none whitespace-nowrap text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent-water)]">
            {PROFILE.name}
          </span>
        </a>

        {/* Center Navigation (Desktop) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1.5">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`nav-link-light relative px-3.5 py-2 font-mono-tech text-xs uppercase tracking-[0.14em] rounded-full ${
                  isActive
                    ? 'text-[var(--accent-water)] bg-[var(--pill-bg)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleCalmWater}
            title={calmWater ? 'Enable interactive pond ripples' : 'Pause pond ripples (Calm Water)'}
            aria-label={calmWater ? 'Enable interactive pond ripples' : 'Pause pond ripples'}
            className={`hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
              calmWater
                ? 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                : 'border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Waves className="h-4 w-4" />
          </button>

          <button
            ref={themeBtnRef}
            type="button"
            data-theme-toggle="true"
            onClick={handleThemeClick}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} pond theme`}
            title={`Switch to ${theme === 'dark' ? 'Morning Pond (Light)' : 'Deep Pond (Dark)'}`}
            className={`theme-toggle-btn relative overflow-visible inline-flex h-10 w-10 items-center justify-center rounded-full border bg-[var(--bg-surface-solid)] hover:border-[var(--border-strong)] ${
              theme === 'dark'
                ? 'border-amber-300/25 text-amber-300'
                : 'border-sky-700/25 text-sky-800'
            } ${isSquashing ? 'theme-toggle-squash' : ''}`}
          >
            {squashTick > 0 && (
              <span
                key={`burst-${squashTick}`}
                aria-hidden="true"
                className="theme-toggle-burst pointer-events-none absolute inset-0 rounded-full border-2"
                style={{
                  borderColor:
                    theme === 'light'
                      ? 'rgba(56, 189, 248, 0.75)'
                      : 'rgba(251, 191, 36, 0.78)',
                }}
              />
            )}
            <span
              key={theme}
              className="theme-icon-pop relative z-10 inline-flex items-center justify-center"
            >
              {theme === 'dark' ? (
                <svg
                  viewBox="0 0 24 24"
                  className="h-[20px] w-[20px]"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Rising Sun over Ocean Waves */}
                  <path
                    d="M7.5 14a4.5 4.5 0 0 1 9 0"
                    stroke="#fcd34d"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 4.2v2.1M5.6 7.6l1.5 1.5M18.4 7.6l-1.5 1.5M3.5 14h1.7M18.8 14h1.7"
                    stroke="#fcd34d"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M3.5 17.2c1.4-.9 2.8-.9 4.2 0s2.9.9 4.3 0 2.9-.9 4.3 0 2.8.9 4.2 0"
                    stroke="#67e8f9"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6.2 20c1.2-.7 2.4-.7 3.6 0s2.4.7 3.6 0 2.4-.7 3.6 0"
                    stroke="#67e8f9"
                    strokeWidth="1.55"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="h-[20px] w-[20px]"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Crescent Moon over Ocean Waves */}
                  <path
                    d="M15.6 11.9A4.8 4.8 0 0 1 9.8 6.1a4.8 4.8 0 1 0 5.8 5.8Z"
                    stroke="#0c4a6e"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="#0c4a6e"
                    fillOpacity="0.16"
                  />
                  <circle cx="16.8" cy="6.2" r="1.15" fill="#0284c7" />
                  <path
                    d="M3.5 17.2c1.4-.9 2.8-.9 4.2 0s2.9.9 4.3 0 2.9-.9 4.3 0 2.8.9 4.2 0"
                    stroke="#0f766e"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6.2 20c1.2-.7 2.4-.7 3.6 0s2.4.7 3.6 0 2.4-.7 3.6 0"
                    stroke="#0f766e"
                    strokeWidth="1.55"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                </svg>
              )}
            </span>
          </button>

          <a
            ref={resumeRef}
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic-resume="true"
            onPointerMove={handleResumePointerMove}
            onPointerLeave={handleResumePointerLeave}
            style={{
              transform: mag.active
                ? `translate3d(${mag.x.toFixed(2)}px, ${mag.y.toFixed(2)}px, 0) scale(1.03)`
                : 'translate3d(0px, 0px, 0px) scale(1)',
              transition: mag.active
                ? 'transform 85ms ease-out, box-shadow 200ms ease, border-color 200ms ease'
                : 'transform 460ms cubic-bezier(0.22, 1.45, 0.36, 1), box-shadow 260ms ease, border-color 200ms ease',
              boxShadow: mag.active ? 'var(--box-glow)' : undefined,
            }}
            className="magnetic-resume-btn hidden sm:inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--cta-bg)] px-5 py-2.5 font-mono-tech text-xs font-medium uppercase tracking-[0.12em] text-[var(--cta-text)]"
          >
            <span
              aria-hidden="true"
              className="magnetic-resume-glow"
              style={{
                opacity: mag.active ? 1 : 0,
                background: `radial-gradient(circle 72px at ${mag.glowX}% ${mag.glowY}%, rgba(79, 209, 197, 0.34), transparent 72%)`,
              }}
            />
            <span
              className="relative z-10 inline-flex items-center gap-2"
              style={{
                transform: mag.active
                  ? `translate3d(${(mag.x * 0.38).toFixed(2)}px, ${(mag.y * 0.38).toFixed(2)}px, 0)`
                  : 'translate3d(0px, 0px, 0px)',
                transition: mag.active
                  ? 'transform 85ms ease-out'
                  : 'transform 460ms cubic-bezier(0.22, 1.45, 0.36, 1)',
              }}
            >
              <FileText className="h-4 w-4" />
              Resume
            </span>
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden border-b border-[var(--border-hairline)] px-4 py-4"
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
