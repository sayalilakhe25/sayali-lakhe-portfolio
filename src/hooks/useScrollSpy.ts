import { useEffect, useState } from 'react';

export function useScrollSpy(sectionIds: string[], offsetPx = 140): string {
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    let rafId = 0;
    let cachedOffsets: Array<{ id: string; top: number }> = [];

    const measureSections = () => {
      cachedOffsets = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          return el ? { id, top: el.offsetTop } : null;
        })
        .filter((item): item is { id: string; top: number } => item !== null);
    };

    const updateActive = () => {
      if (cachedOffsets.length === 0) measureSections();
      const scrollY = window.scrollY + offsetPx;
      let current = 'hero';

      for (const section of cachedOffsets) {
        if (section.top <= scrollY) {
          current = section.id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActive);
    };

    const onResize = () => {
      measureSections();
      updateActive();
    };

    measureSections();
    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
    };
  }, [sectionIds, offsetPx]);

  return activeId;
}
