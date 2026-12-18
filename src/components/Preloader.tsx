import { useEffect, useState } from 'react';

interface PreloaderProps {
  reducedMotion: boolean;
}

const WORDMARK_CHARS = Array.from('SAYALI.LAKHE');

export function Preloader({ reducedMotion }: PreloaderProps) {
  const [charsVisible, setCharsVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setDone(true);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let rafInner = 0;
    const rafOuter = requestAnimationFrame(() => {
      rafInner = requestAnimationFrame(() => {
        setCharsVisible(true);
      });
    });

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
      document.body.style.overflow = previousOverflow;
    }, 1220);

    const doneTimer = window.setTimeout(() => {
      setDone(true);
    }, 2060);

    return () => {
      cancelAnimationFrame(rafOuter);
      cancelAnimationFrame(rafInner);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [reducedMotion]);

  if (done) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden ${
        exiting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
      style={{
        backgroundColor: 'var(--bg-pond)',
        transform: exiting ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        transition: 'transform 800ms cubic-bezier(0.83, 0, 0.17, 1)',
        willChange: 'transform',
      }}
    >
      <p className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tighter select-none">
        {WORDMARK_CHARS.map((char, index) => (
          <span
            key={`${char}-${index}`}
            className={`inline-block ${
              char === '.' ? 'text-[var(--accent-water)]' : 'text-[var(--text-primary)]'
            }`}
            style={{
              opacity: charsVisible ? 1 : 0,
              transitionProperty: 'opacity',
              transitionDuration: '450ms',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              transitionDelay: `${index * 45}ms`,
            }}
          >
            {char}
          </span>
        ))}
      </p>
    </div>
  );
}
