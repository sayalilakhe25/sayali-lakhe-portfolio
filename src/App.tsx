import { useEffect, useMemo, useState } from 'react';
import { NAV_LINKS } from './data/portfolio';
import { fastScrollToHash } from './utils/fastScroll';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useScrollSpy } from './hooks/useScrollSpy';
import { useTheme } from './hooks/useTheme';
import { PondRippleCanvas } from './components/PondRippleCanvas';
import { PondFishCanvas } from './components/PondFishCanvas';
import { Preloader } from './components/Preloader';
import { RippleCursor } from './components/RippleCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { EducationSection } from './components/EducationSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const [calmWater, setCalmWater] = useState(false);
  const [selectedExperienceId, setSelectedExperienceId] = useState<string | null>(null);
  const [selectedCertId, setSelectedCertId] = useState<string | null>(null);

  const sectionIds = useMemo(
    () => ['hero', ...NAV_LINKS.map((l) => l.id), 'contact'],
    []
  );
  const activeSection = useScrollSpy(sectionIds);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      if (!(e.target instanceof Element)) return;
      const anchor = e.target.closest('a[href^="#"]');
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute('href');
      if (href && fastScrollToHash(href)) {
        e.preventDefault();
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Opening & Refresh Splash Curtain */}
      <Preloader reducedMotion={reducedMotion} />

      {/* Interactive Pond Water Ripple Surface */}
      <PondRippleCanvas
        theme={theme}
        reducedMotion={reducedMotion}
        calmWater={calmWater}
      />

      {/* Realistic Submerged Koi Fish */}
      <PondFishCanvas
        theme={theme}
        reducedMotion={reducedMotion}
        calmWater={calmWater}
      />

      {/* Desktop Minimal Ripple Ring Cursor */}
      <RippleCursor enabled={!reducedMotion && !calmWater} />

      {/* Fixed Navigation */}
      <Navbar
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        calmWater={calmWater}
        onToggleCalmWater={() => setCalmWater((prev) => !prev)}
      />

      {/* Main Content */}
      <main className="relative z-10">
        <HeroSection
          onSelectExperience={(id) => setSelectedExperienceId(id)}
          onSelectCertification={(id) => setSelectedCertId(id)}
        />
        <AboutSection />
        <ExperienceSection
          highlightedId={selectedExperienceId}
          onSelectExperience={(id) => setSelectedExperienceId(id)}
        />
        <ProjectsSection />
        <SkillsSection />
        <CertificationsSection
          highlightedId={selectedCertId}
          onSelectCertification={(id) => setSelectedCertId(id)}
        />
        <EducationSection />
        <ContactSection />
      </main>

      <div className="relative z-10">
        <Footer
          calmWater={calmWater}
          onToggleCalmWater={() => setCalmWater((prev) => !prev)}
        />
      </div>
    </div>
  );
}

export default App;
