'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  DEVELOPER_PROFILE,
  HERO_INTERACTIVE_KEYWORDS,
  INITIAL_CREATIVE_RELEASES,
  INITIAL_PROJECTS,
  type FieldMode,
  type HeroKeywordSpec,
  type PortfolioView,
  type ProjectCategory,
  type ProjectItem,
  type ThemeMode,
} from '@/lib/portfolio-data';
import {
  deriveThemeAccentTokens,
  getViewDirection,
  normalizeHexColor,
  stepPortfolioTab,
} from '@/lib/portfolio-logic';
import KineticField2D from '@/components/KineticField2D';
import TopHeader from '@/components/TopHeader';
import HeroView from '@/components/HeroView';
import ProjectsView from '@/components/ProjectsView';
import AboutView from '@/components/AboutView';
import ProjectModal from '@/components/ProjectModal';
import EasterEggLayer from '@/components/EasterEggLayer';
import CelScrollbar from '@/components/CelScrollbar';
import { prefetchPortfolioResources } from '@/components/GitHubPreviewCard';
import { dispatchWaveImpulse } from '@/components/WaveReactive';

const STORAGE_KEYS = {
  theme: 'portfolio-theme',
  animations: 'portfolio-animations-enabled',
  accent: 'portfolio-accent-color',
} as const;

const DEFAULT_ACCENT_SOURCE = '#0062D1';

const VIEW_VARIANTS = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 20,
    scale: 0.99,
    filter: 'blur(6px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: 'blur(0px)',
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -20,
    scale: 0.99,
    filter: 'blur(6px)',
  }),
};

export default function PortfolioPage() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [accentSourceHex, setAccentSourceHex] = useState<string>(DEFAULT_ACCENT_SOURCE);
  const projects = INITIAL_PROJECTS;
  const releases = INITIAL_CREATIVE_RELEASES;

  const [activeView, setActiveView] = useState<PortfolioView>('home');
  const [direction, setDirection] = useState(1);
  const [fieldMode, setFieldMode] = useState<FieldMode>('flow');
  const [activeKeyword, setActiveKeyword] = useState<string | null>(null);
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [pulseNonce, setPulseNonce] = useState(0);
  const [themeWave, setThemeWave] = useState<{
    id: number;
    x: number;
    y: number;
    toTheme: ThemeMode;
  } | null>(null);

  const tabSwipeLockRef = useRef(0);
  const activeViewRef = useRef<PortfolioView>(activeView);
  const selectedProjectRef = useRef<ProjectItem | null>(selectedProject);

  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);

  useEffect(() => {
    selectedProjectRef.current = selectedProject;
  }, [selectedProject]);

  const accentTokens = useMemo(
    () => deriveThemeAccentTokens(accentSourceHex),
    [accentSourceHex],
  );
  const resolvedAccentHex =
    theme === 'dark' ? accentTokens.darkHex : accentTokens.lightHex;
  const resolvedAccentRgb =
    theme === 'dark' ? accentTokens.darkRgb : accentTokens.lightRgb;

  // Hydrate user preferences, pre-fetch remote GitHub OG + YouTube avatar assets, and fire initial load wave across top bar
  useEffect(() => {
    prefetchPortfolioResources(INITIAL_PROJECTS);

    let waveTimer: ReturnType<typeof setTimeout> | null = null;
    const raf = requestAnimationFrame(() => {
      let animAllowed = true;
      try {
        const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
        if (savedTheme === 'dark' || savedTheme === 'light') {
          setTheme(savedTheme);
        }

        const savedAnim = localStorage.getItem(STORAGE_KEYS.animations);
        if (savedAnim === 'false') {
          setAnimationsEnabled(false);
          animAllowed = false;
        }

        const savedAccent = localStorage.getItem(STORAGE_KEYS.accent);
        if (savedAccent) {
          setAccentSourceHex(normalizeHexColor(savedAccent, DEFAULT_ACCENT_SOURCE));
        }
      } catch {
        // Ignore storage / parse issues
      }

      if (animAllowed) {
        waveTimer = setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent('ark-wave-canvas', { detail: { x: 72, y: 32, strength: 1.2 } }),
          );
          dispatchWaveImpulse({ x: 72, y: 32, strength: 1.05 });
        }, 120);
      }
    });
    return () => {
      cancelAnimationFrame(raf);
      if (waveTimer) clearTimeout(waveTimer);
    };
  }, []);

  // Synchronize light/dark class + universal CSS theme variables across entire site
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.setProperty('--accent', accentTokens.darkHex);
      root.style.setProperty('--accent-hover', accentTokens.darkHoverHex);
      root.style.setProperty('--accent-ink', accentTokens.darkInkHex);
      root.style.setProperty('--accent-rgb', accentTokens.darkRgb);
    } else {
      root.classList.remove('dark');
      root.style.setProperty('--accent', accentTokens.lightHex);
      root.style.setProperty('--accent-hover', accentTokens.lightHoverHex);
      root.style.setProperty('--accent-ink', accentTokens.lightInkHex);
      root.style.setProperty('--accent-rgb', accentTokens.lightRgb);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
      localStorage.setItem(STORAGE_KEYS.accent, accentTokens.sourceHex);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme, accentTokens]);

  const handleAccentColorChange = useCallback((nextHex: string) => {
    setAccentSourceHex(normalizeHexColor(nextHex, DEFAULT_ACCENT_SOURCE));
  }, []);

  const handleToggleAnimations = useCallback(() => {
    setAnimationsEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.animations, String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const handleNavigate = useCallback(
    (nextView: PortfolioView) => {
      if (nextView === activeView) {
        window.scrollTo({ top: 0, behavior: animationsEnabled ? 'smooth' : 'auto' });
        return;
      }
      setDirection(getViewDirection(activeView, nextView));
      setActiveView(nextView);
      setPulseNonce((n) => n + 1);
      window.scrollTo({ top: 0, behavior: animationsEnabled ? 'smooth' : 'auto' });
    },
    [activeView, animationsEnabled],
  );

  // 2-Finger Horizontal Slide (deltaX) & Ctrl + Scroll tab switching across Home, Projects & About
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (selectedProjectRef.current) return;

      const isCtrlScroll = e.ctrlKey && Math.abs(e.deltaY) > 6;
      const isHorizontalSlide =
        !e.ctrlKey &&
        Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.35 &&
        Math.abs(e.deltaX) > 28;

      if (!isCtrlScroll && !isHorizontalSlide) return;

      if (isCtrlScroll) {
        e.preventDefault();
      }

      const now = performance.now();
      if (now - tabSwipeLockRef.current < 520) return;

      const delta = isCtrlScroll ? e.deltaY : e.deltaX;
      const step: -1 | 1 = delta > 0 ? 1 : -1;
      tabSwipeLockRef.current = now;

      const current = activeViewRef.current;
      const next = stepPortfolioTab(current, step);
      setDirection(step);
      setActiveView(next);
      setPulseNonce((n) => n + 1);
      window.scrollTo({ top: 0, behavior: animationsEnabled ? 'smooth' : 'auto' });
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [animationsEnabled]);

  const handleKeywordClick = useCallback(
    (spec: HeroKeywordSpec) => {
      setFieldMode(spec.targetFieldMode);
      setProjectCategory(spec.category);
      handleNavigate(spec.targetView);
    },
    [handleNavigate],
  );

  const handleSignalWave = useCallback(() => {
    setFieldMode((prev) => (prev === 'flow' ? 'harmonic' : 'flow'));
    setPulseNonce((n) => n + 1);
  }, []);

  const handleToggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const ox = origin?.x ?? w - 96;
      const oy = origin?.y ?? 32;

      if (animationsEnabled && typeof window !== 'undefined') {
        const waveId = Date.now();
        setThemeWave({ id: waveId, x: ox, y: oy, toTheme: nextTheme });
        window.dispatchEvent(
          new CustomEvent('ark-wave-canvas', { detail: { x: ox, y: oy, strength: 1.35 } }),
        );
        dispatchWaveImpulse({ x: ox, y: oy, strength: 1.3 });
        setTimeout(() => {
          setThemeWave((cur) => (cur?.id === waveId ? null : cur));
        }, 620);
      }

      document.documentElement.classList.toggle('dark', nextTheme === 'dark');
      setTheme(nextTheme);
    },
    [theme, animationsEnabled],
  );

  const activeCategory: Exclude<ProjectCategory, 'all'> | null = activeKeyword
    ? HERO_INTERACTIVE_KEYWORDS[activeKeyword]?.category ?? null
    : projectCategory !== 'all'
      ? projectCategory
      : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200">
        {/* Scroll-reactive top-left corner studio light blending smoothly into the halftone field */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 corner-keylight-backdrop"
        />

        {/* Interactive 2D Graded Halftone Field Canvas (z-0 background) */}
        <KineticField2D
          theme={theme}
          fieldMode={fieldMode}
          activeCategory={activeCategory}
          pulseNonce={pulseNonce}
          animationsEnabled={animationsEnabled}
          accentHex={resolvedAccentHex}
          accentRgb={resolvedAccentRgb}
        />

        {/* 3-Zone Top Navigation appearing behind the initial load wave */}
        <TopHeader
          activeView={activeView}
          onNavigate={handleNavigate}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          animationsEnabled={animationsEnabled}
          onToggleAnimations={handleToggleAnimations}
          accentColor={accentSourceHex}
          onAccentColorChange={handleAccentColorChange}
        />

        {/* Directional AlphaBlur Choreographed Page Transitions */}
        <main className="relative z-10 flex-1">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeView}
              custom={direction}
              variants={VIEW_VARIANTS}
              initial={animationsEnabled ? 'enter' : false}
              animate="center"
              exit={animationsEnabled ? 'exit' : { opacity: 0 }}
              transition={{
                duration: animationsEnabled ? 0.22 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {activeView === 'home' && (
                <HeroView
                  theme={theme}
                  animationsEnabled={animationsEnabled}
                  accentColor={resolvedAccentHex}
                  projects={projects}
                  activeKeyword={activeKeyword}
                  onKeywordHover={setActiveKeyword}
                  onKeywordClick={handleKeywordClick}
                  onNavigate={handleNavigate}
                  onSelectProject={setSelectedProject}
                />
              )}

              {activeView === 'work' && (
                <ProjectsView
                  projects={projects}
                  animationsEnabled={animationsEnabled}
                  category={projectCategory}
                  onCategoryChange={setProjectCategory}
                  onSelectProject={setSelectedProject}
                />
              )}

              {activeView === 'about' && (
                <AboutView
                  animationsEnabled={animationsEnabled}
                  releases={releases}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Editorial Monochrome Footer with feathered hairline over halftone */}
        <footer className="relative z-10 bg-gradient-to-t from-[var(--bg-canvas)]/72 via-[var(--bg-canvas)]/32 to-transparent">
          <div className="hairline-fade smart-shell" aria-hidden="true" />
          <div className="smart-shell flex flex-wrap items-center justify-between gap-4 py-6 text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              {DEVELOPER_PROFILE.fullName} · {DEVELOPER_PROFILE.handle}
            </span>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => handleNavigate('work')}
                className="hover:text-zinc-950 dark:hover:text-white cursor-pointer transition-colors"
              >
                Projects
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('about')}
                className="hover:text-zinc-950 dark:hover:text-white cursor-pointer transition-colors"
              >
                About &amp; Channel
              </button>
              <a
                href={DEVELOPER_PROFILE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)] transition-colors"
              >
                {DEVELOPER_PROFILE.instagramHandle}
              </a>
            </div>
          </div>
        </footer>

        {/* Desktop-only custom cel-shaded halftone scrollbar */}
        <CelScrollbar animationsEnabled={animationsEnabled} />

        {/* Hidden Easter Egg Feedback Layer */}
        <EasterEggLayer
          animationsEnabled={animationsEnabled}
          onSignalWave={handleSignalWave}
        />

        {/* Expanding Theme Transition Wave Ring */}
        {themeWave && (
          <motion.div
            key={themeWave.id}
            aria-hidden="true"
            initial={{
              scale: 0,
              opacity: 0.72,
            }}
            animate={{
              scale: 28,
              opacity: 0,
            }}
            transition={{
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              left: themeWave.x,
              top: themeWave.y,
              width: 140,
              height: 140,
              marginLeft: -70,
              marginTop: -70,
              borderRadius: '9999px',
              border: `3px solid rgba(${resolvedAccentRgb}, 0.8)`,
              background:
                themeWave.toTheme === 'light'
                  ? `radial-gradient(circle, rgba(251,251,249,0.06) 45%, rgba(${resolvedAccentRgb},0.22) 88%, transparent 100%)`
                  : `radial-gradient(circle, rgba(7,8,11,0.08) 45%, rgba(${resolvedAccentRgb},0.26) 88%, transparent 100%)`,
            }}
            className="pointer-events-none fixed z-40 will-change-transform"
          />
        )}

        {/* Project Detail Modal */}
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </MotionConfig>
  );
}
