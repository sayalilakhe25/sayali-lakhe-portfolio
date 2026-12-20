import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { NAV_LINKS } from './data/portfolio';
import { fastScrollToHash } from './utils/fastScroll';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useScrollSpy } from './hooks/useScrollSpy';
import { PondTheme, useTheme } from './hooks/useTheme';
import { RippleDistortion } from './components/RippleDistortion';
import { PondFishCanvas } from './components/PondFishCanvas';
import { LightRays } from './components/LightRays';
import { Preloader } from './components/Preloader';
import { RippleCursor } from './components/RippleCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HighlightsOverviewSection } from './components/HighlightsOverviewSection';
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
  const [themeWave, setThemeWave] = useState<{
    id: number;
    x: number;
    y: number;
    size: number;
    toTheme: PondTheme;
  } | null>(null);
  const waveTimerRef = useRef<number | null>(null);
  const waveIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (waveTimerRef.current !== null) {
        window.clearTimeout(waveTimerRef.current);
      }
    };
  }, []);

  const handleToggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const nextTheme: PondTheme = theme === 'dark' ? 'light' : 'dark';
      const x = origin?.x ?? window.innerWidth - 132;
      const y = origin?.y ?? 40;
      const endRadius =
        Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        ) + 24;

      if (!reducedMotion) {
        if (waveTimerRef.current !== null) {
          window.clearTimeout(waveTimerRef.current);
        }
        waveIdRef.current += 1;
        setThemeWave({
          id: waveIdRef.current,
          x,
          y,
          size: endRadius * 2,
          toTheme: nextTheme,
        });
        waveTimerRef.current = window.setTimeout(() => {
          setThemeWave(null);
          waveTimerRef.current = null;
        }, 760);
      }

      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!reducedMotion && typeof docWithVT.startViewTransition === 'function') {
        const transition = docWithVT.startViewTransition(() => {
          flushSync(() => {
            toggleTheme();
          });
          window.dispatchEvent(
            new CustomEvent('pond-theme-transition', {
              detail: { theme: nextTheme, x, y, instant: true },
            })
          );
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 680,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Silently ignore aborted transition on rapid double-click
          });
      } else {
        toggleTheme();
        window.dispatchEvent(
          new CustomEvent('pond-theme-transition', {
            detail: { theme: nextTheme, x, y, instant: false },
          })
        );
      }
    },
    [theme, toggleTheme, reducedMotion]
  );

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

      {/* Interactive Ocean Water Ripple Distortion Surface (React Bits) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none select-none"
        style={{ transform: 'translateZ(0)' }}
      >
        <RippleDistortion
          src={theme === 'dark' ? './ocean-dark.jpg' : './ocean-light.jpg'}
          brushSize={165}
          strength={0.22}
          swirl={0.9}
          rings={4}
          spread={5.2}
          fade={4.0}
          spacing={18}
          dispersion={theme === 'dark' ? 0.35 : 0.3}
          glint={theme === 'dark' ? 0.44 : 0.54}
          tint={theme === 'dark' ? '#38bdf8' : '#0284c7'}
          tintAmount={theme === 'dark' ? 0.18 : 0.2}
          highlightColor={theme === 'dark' ? '#a5f3fc' : '#ffffff'}
          grayscale={false}
          trigger="both"
          clickStrength={2.2}
          quality="medium"
          enabled={!calmWater && !reducedMotion}
        />
      </div>

      {/* Realistic Submerged Koi Fish */}
      <PondFishCanvas
        theme={theme}
        reducedMotion={reducedMotion}
        calmWater={calmWater}
      />

      {/* Overhead Volumetric Light Rays from Top-Center */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 pointer-events-none select-none ${
          theme === 'dark' ? 'z-[45]' : 'z-[2]'
        }`}
        style={{
          mixBlendMode: 'screen',
        }}
      >
        <LightRays
          raysOrigin="top-center"
          raysColor={theme === 'dark' ? '#d8f9ff' : '#ffffff'}
          raysSpeed={calmWater || reducedMotion ? 0 : 0.72}
          lightSpread={0.46}
          rayLength={2.9}
          rayDensity={1.75}
          raySharpness={0.76}
          glow={theme === 'dark' ? 0.60 : 0.65}
          haze={0.22}
          atmosphere={theme === 'dark' ? 0.78 : 0.25}
          intensity={theme === 'dark' ? 1.38 : 1.2}
          pulsating={!calmWater && !reducedMotion}
          fadeDistance={1.15}
          saturation={theme === 'dark' ? 1.05 : 0.65}
          followMouse={!calmWater && !reducedMotion}
          mouseInfluence={0.14}
          cursorShadow={!calmWater && !reducedMotion}
          clickPulse={!calmWater && !reducedMotion}
          opacity={theme === 'dark' ? 0.76 : 0.72}
          maxDevicePixelRatio={1.35}
        />
      </div>

      {/* Desktop Minimal Ripple Ring Cursor */}
      <RippleCursor enabled={!reducedMotion && !calmWater} />

      {/* Fixed Navigation */}
      <Navbar
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        calmWater={calmWater}
        onToggleCalmWater={() => setCalmWater((prev) => !prev)}
      />

      {/* Main Content */}
      <main className="relative z-10">
        <HeroSection />
        <HighlightsOverviewSection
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

      {themeWave && (
        <div
          key={themeWave.id}
          aria-hidden="true"
          className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
        >
          <div
            className="theme-wave-halo absolute rounded-full"
            style={{
              left: themeWave.x,
              top: themeWave.y,
              width: themeWave.size,
              height: themeWave.size,
              background:
                themeWave.toTheme === 'light'
                  ? 'radial-gradient(circle, transparent 64%, rgba(251, 191, 36, 0.24) 80%, rgba(56, 189, 248, 0.42) 93%, transparent 100%)'
                  : 'radial-gradient(circle, transparent 64%, rgba(14, 165, 233, 0.22) 80%, rgba(79, 209, 197, 0.42) 93%, transparent 100%)',
            }}
          />
        </div>
      )}
    </div>
  );
}

export default App;
