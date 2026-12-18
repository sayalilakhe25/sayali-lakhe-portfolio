import { useEffect, useRef, useState } from 'react';

interface RippleCursorProps {
  enabled: boolean;
}

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [role="tab"], label';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';
const RING_RADIUS = 17; // half of 34px
const PULSE_DURATION_MS = 420;

export function RippleCursor({ enabled }: RippleCursorProps) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const pulseRef = useRef<HTMLDivElement | null>(null);
  const [canRender, setCanRender] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: fine)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const onChange = (e: MediaQueryListEvent) => setCanRender(e.matches);
    setCanRender(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!enabled || !canRender) return;

    let targetX = 0;
    let targetY = 0;
    let ringX = 0;
    let ringY = 0;
    let currentScale = 1;
    let currentOpacity = 0;
    let targetOpacity = 0;
    let isHovered = false;
    let lastHovered: boolean | null = null;
    let isPressed = false;
    let needsSnap = true;

    let pulseActive = false;
    let pulseStartMs = 0;
    let pulseX = 0;
    let pulseY = 0;

    let lastTimeMs = performance.now();
    let rafId = 0;

    const updateTargetFlags = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        isHovered = false;
        targetOpacity = 1;
        return;
      }
      if (target.closest(TEXT_INPUT_SELECTOR)) {
        isHovered = false;
        targetOpacity = 0;
        return;
      }
      targetOpacity = 1;
      isHovered = Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        targetOpacity = 0;
        needsSnap = true;
        return;
      }

      targetX = e.clientX;
      targetY = e.clientY;

      if (needsSnap) {
        ringX = targetX;
        ringY = targetY;
        needsSnap = false;
      }

      updateTargetFlags(e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;

      targetX = e.clientX;
      targetY = e.clientY;
      if (needsSnap) {
        ringX = targetX;
        ringY = targetY;
        needsSnap = false;
      }

      isPressed = true;
      updateTargetFlags(e.target);

      // Trigger subtle outward click-pulse ring
      pulseActive = true;
      pulseStartMs = performance.now();
      pulseX = e.clientX;
      pulseY = e.clientY;
    };

    const onPointerUp = () => {
      isPressed = false;
    };

    const onHide = () => {
      targetOpacity = 0;
      isPressed = false;
      isHovered = false;
      needsSnap = true;
    };

    const loop = (nowMs: number) => {
      const dtSec = Math.min((nowMs - lastTimeMs) * 0.001, 0.05);
      lastTimeMs = nowMs;

      // Frame-rate-independent exponential smoothing
      const posFactor = 1 - Math.exp(-24 * dtSec);
      const scaleFactor = 1 - Math.exp(-20 * dtSec);
      const opacityFactor = 1 - Math.exp(-22 * dtSec);

      const targetScale = isPressed ? 0.82 : isHovered ? 1.42 : 1;
      const settled =
        Math.abs(targetX - ringX) < 0.05 &&
        Math.abs(targetY - ringY) < 0.05 &&
        Math.abs(targetScale - currentScale) < 0.002 &&
        Math.abs(targetOpacity - currentOpacity) < 0.005;

      const ringEl = ringRef.current;
      if (ringEl) {
        if (!settled) {
          ringX += (targetX - ringX) * posFactor;
          ringY += (targetY - ringY) * posFactor;
          currentScale += (targetScale - currentScale) * scaleFactor;
          currentOpacity += (targetOpacity - currentOpacity) * opacityFactor;

          ringEl.style.transform = `translate3d(${(ringX - RING_RADIUS).toFixed(2)}px, ${(
            ringY - RING_RADIUS
          ).toFixed(2)}px, 0) scale(${currentScale.toFixed(3)})`;
          ringEl.style.opacity = currentOpacity < 0.01 ? '0' : currentOpacity.toFixed(3);
        }

        if (lastHovered !== isHovered) {
          lastHovered = isHovered;
          ringEl.style.borderColor = isHovered
            ? 'color-mix(in srgb, var(--accent-water) 90%, transparent)'
            : 'color-mix(in srgb, var(--accent-water) 62%, transparent)';
          ringEl.style.backgroundColor = isHovered
            ? 'color-mix(in srgb, var(--accent-water) 10%, transparent)'
            : 'transparent';
        }
      }

      const pulseEl = pulseRef.current;
      if (pulseEl) {
        if (pulseActive) {
          const progress = (nowMs - pulseStartMs) / PULSE_DURATION_MS;
          if (progress >= 1) {
            pulseActive = false;
            pulseEl.style.opacity = '0';
          } else {
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const pulseScale = 0.85 + easeOut * 1.3;
            const pulseOpacity = (1 - easeOut) * 0.55;
            pulseEl.style.transform = `translate3d(${(pulseX - RING_RADIUS).toFixed(2)}px, ${(
              pulseY - RING_RADIUS
            ).toFixed(2)}px, 0) scale(${pulseScale.toFixed(3)})`;
            pulseEl.style.opacity = pulseOpacity.toFixed(3);
          }
        } else {
          pulseEl.style.opacity = '0';
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onHide);
    window.addEventListener('blur', onHide);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onHide);
      window.removeEventListener('blur', onHide);
    };
  }, [enabled, canRender]);

  if (!enabled || !canRender) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 z-50 pointer-events-none">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-[34px] w-[34px] rounded-full border"
        style={{
          opacity: 0,
          willChange: 'transform, opacity',
          transition: 'border-color 180ms ease, background-color 180ms ease',
        }}
      />
      <div
        ref={pulseRef}
        className="fixed top-0 left-0 h-[34px] w-[34px] rounded-full border border-[var(--accent-water)]"
        style={{
          opacity: 0,
          willChange: 'transform, opacity',
        }}
      />
    </div>
  );
}
