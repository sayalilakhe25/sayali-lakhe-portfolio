import { useRef, useState } from 'react';
import type {
  AnchorHTMLAttributes,
  FocusEvent as ReactFocusEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';

interface MagneticAnchorProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  maxX?: number;
  maxY?: number;
  strength?: number;
  hoverScale?: number;
  innerParallax?: number;
  sheenRadius?: number;
  sheenAlpha?: number;
  innerClassName?: string;
}

export function MagneticAnchor({
  children,
  className = '',
  style,
  maxX = 5.5,
  maxY = 4,
  strength = 0.16,
  hoverScale = 1.015,
  innerParallax = 0.28,
  sheenRadius = 64,
  sheenAlpha = 0.22,
  innerClassName = '',
  onPointerMove,
  onPointerLeave,
  onBlur,
  ...rest
}: MagneticAnchorProps) {
  const anchorRef = useRef<HTMLAnchorElement | null>(null);
  const [mag, setMag] = useState({
    x: 0,
    y: 0,
    active: false,
    glowX: 50,
    glowY: 50,
  });

  const reset = () => {
    setMag({ x: 0, y: 0, active: false, glowX: 50, glowY: 50 });
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    onPointerMove?.(e);
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = anchorRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const x = Math.max(-maxX, Math.min(maxX, dx * strength));
    const y = Math.max(-maxY, Math.min(maxY, dy * strength));
    const glowX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const glowY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    setMag({ x, y, active: true, glowX, glowY });
  };

  const handlePointerLeave = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    onPointerLeave?.(e);
    reset();
  };

  const handleBlur = (e: ReactFocusEvent<HTMLAnchorElement>) => {
    onBlur?.(e);
    reset();
  };

  return (
    <a
      ref={anchorRef}
      {...rest}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
      style={{
        ...style,
        transform: mag.active
          ? `translate3d(${mag.x.toFixed(2)}px, ${mag.y.toFixed(2)}px, 0) scale(${hoverScale})`
          : 'translate3d(0px, 0px, 0px) scale(1)',
        transition: mag.active
          ? 'transform 95ms ease-out, box-shadow 200ms ease, border-color 200ms ease, background-color 200ms ease, color 200ms ease'
          : 'transform 420ms cubic-bezier(0.22, 1.32, 0.36, 1), box-shadow 260ms ease, border-color 200ms ease, background-color 200ms ease, color 200ms ease',
        boxShadow: mag.active ? 'var(--box-glow-soft)' : style?.boxShadow,
      }}
      className={`relative overflow-hidden will-change-transform ${className}`}
    >
      <span
        aria-hidden="true"
        className="magnetic-resume-glow"
        style={{
          opacity: mag.active ? 1 : 0,
          background: `radial-gradient(circle ${sheenRadius}px at ${mag.glowX}% ${mag.glowY}%, rgba(79, 209, 197, ${sheenAlpha}), transparent 72%)`,
        }}
      />
      <span
        className={`relative z-10 inline-flex items-center justify-center ${innerClassName}`}
        style={{
          transform: mag.active
            ? `translate3d(${(mag.x * innerParallax).toFixed(2)}px, ${(mag.y * innerParallax).toFixed(2)}px, 0)`
            : 'translate3d(0px, 0px, 0px)',
          transition: mag.active
            ? 'transform 95ms ease-out'
            : 'transform 420ms cubic-bezier(0.22, 1.32, 0.36, 1)',
        }}
      >
        {children}
      </span>
    </a>
  );
}
