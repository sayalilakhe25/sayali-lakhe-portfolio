import { useEffect, useState } from 'react';

export function useScrollSpy(sectionIds: string[], offsetPx = 140): string {
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    let rafId = 0;

    const updateActive = () => {
      const scrollY = window.scrollY + offsetPx;
      let current = 'hero';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= scrollY) {
          current = id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [sectionIds, offsetPx]);

  return activeId;
}
