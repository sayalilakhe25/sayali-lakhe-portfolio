let activeScrollRaf = 0;
let activeCancelCleanup: (() => void) | null = null;

export function fastScrollToHash(hash: string): boolean {
  const id = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!id) return false;

  const targetEl = document.getElementById(id);
  if (id !== 'hero' && !targetEl) return false;

  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const rawTargetY =
    id === 'hero'
      ? 0
      : (targetEl?.getBoundingClientRect().top ?? 0) + window.scrollY - 88;
  const targetY = Math.min(maxScroll, Math.max(0, rawTargetY));

  if (activeScrollRaf) {
    cancelAnimationFrame(activeScrollRaf);
    activeScrollRaf = 0;
  }
  if (activeCancelCleanup) {
    activeCancelCleanup();
    activeCancelCleanup = null;
  }

  const startY = window.scrollY;
  const delta = targetY - startY;
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || Math.abs(delta) < 4) {
    window.scrollTo(0, targetY);
    window.history.replaceState(null, '', `#${id}`);
    return true;
  }

  const duration = Math.min(300, Math.max(180, Math.abs(delta) * 0.045));
  const startTime = performance.now();

  const stopAnimation = () => {
    if (activeScrollRaf) {
      cancelAnimationFrame(activeScrollRaf);
      activeScrollRaf = 0;
    }
    if (activeCancelCleanup) {
      activeCancelCleanup();
      activeCancelCleanup = null;
    }
  };

  window.addEventListener('wheel', stopAnimation, { passive: true, once: true });
  window.addEventListener('touchstart', stopAnimation, { passive: true, once: true });
  window.addEventListener('keydown', stopAnimation, { passive: true, once: true });

  activeCancelCleanup = () => {
    window.removeEventListener('wheel', stopAnimation);
    window.removeEventListener('touchstart', stopAnimation);
    window.removeEventListener('keydown', stopAnimation);
  };

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 4);
    window.scrollTo(0, startY + delta * eased);

    if (t < 1) {
      activeScrollRaf = requestAnimationFrame(step);
    } else {
      activeScrollRaf = 0;
      if (activeCancelCleanup) {
        activeCancelCleanup();
        activeCancelCleanup = null;
      }
    }
  };

  window.history.replaceState(null, '', `#${id}`);
  activeScrollRaf = requestAnimationFrame(step);
  return true;
}
