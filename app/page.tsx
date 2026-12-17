'use client';

import { useCallback, useEffect, useState } from 'react';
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
import { getViewDirection } from '@/lib/portfolio-logic';
import KineticField2D from '@/components/KineticField2D';
import TopHeader from '@/components/TopHeader';
import HeroView from '@/components/HeroView';
import ProjectsView from '@/components/ProjectsView';
import AboutView from '@/components/AboutView';
import ProjectModal from '@/components/ProjectModal';
import EasterEggLayer from '@/components/EasterEggLayer';

const STORAGE_KEYS = {
  theme: 'portfolio-theme',
  animations: 'portfolio-animations-enabled',
} as const;

const VIEW_VARIANTS = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 20,
    scale: 0.985,
    filter: 'blur(12px)',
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
    scale: 0.985,
    filter: 'blur(10px)',
  }),
};

export default function PortfolioPage() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const projects = INITIAL_PROJECTS;
  const releases = INITIAL_CREATIVE_RELEASES;

  const [activeView, setActiveView] = useState<PortfolioView>('home');
  const [direction, setDirection] = useState(1);
  const [fieldMode, setFieldMode] = useState<FieldMode>('flow');
  const [activeKeyword, setActiveKeyword] = useState<string | null>(null);
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [pulseNonce, setPulseNonce] = useState(0);

  // Hydrate user preferences safely on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
        if (savedTheme === 'dark' || savedTheme === 'light') {
          setTheme(savedTheme);
        }

        const savedAnim = localStorage.getItem(STORAGE_KEYS.animations);
        if (savedAnim === 'false') setAnimationsEnabled(false);
      } catch {
        // Ignore storage / parse issues
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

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

  const activeCategory: Exclude<ProjectCategory, 'all'> | null = activeKeyword
    ? HERO_INTERACTIVE_KEYWORDS[activeKeyword]?.category ?? null
    : projectCategory !== 'all'
      ? projectCategory
      : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200">
        {/* Subtle monochrome vertical fluted atmospheric gradient dissolving at edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 h-[760px] z-0 fluted-backdrop"
        />

        {/* Interactive 2D Atmospheric Node Field Canvas (z-0 background) */}
        <KineticField2D
          theme={theme}
          fieldMode={fieldMode}
          activeCategory={activeCategory}
          pulseNonce={pulseNonce}
          animationsEnabled={animationsEnabled}
        />

        {/* Reference-inspired 3-Zone Top Navigation dissolving smoothly at bottom */}
        <TopHeader
          activeView={activeView}
          onNavigate={handleNavigate}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          animationsEnabled={animationsEnabled}
          onToggleAnimations={handleToggleAnimations}
        />

        {/* Directional AlphaBlur Choreographed Page Transitions */}
        <main className="relative z-10 flex-1">
          <AnimatePresence mode="popLayout" custom={direction}>
            <motion.div
              key={activeView}
              custom={direction}
              variants={VIEW_VARIANTS}
              initial={animationsEnabled ? 'enter' : false}
              animate="center"
              exit={animationsEnabled ? 'exit' : { opacity: 0 }}
              transition={{
                duration: animationsEnabled ? 0.28 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {activeView === 'home' && (
                <HeroView
                  theme={theme}
                  animationsEnabled={animationsEnabled}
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
          <div className="hairline-fade mx-auto max-w-6xl" aria-hidden="true" />
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-6 text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              {DEVELOPER_PROFILE.fullName} · {DEVELOPER_PROFILE.handle} · Age {DEVELOPER_PROFILE.age}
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
                About &amp; Music
              </button>
              <a
                href={DEVELOPER_PROFILE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#C8370E] dark:hover:text-[#FF5A26] transition-colors"
              >
                {DEVELOPER_PROFILE.instagramHandle}
              </a>
            </div>
          </div>
        </footer>

        {/* Hidden Easter Egg Feedback Layer */}
        <EasterEggLayer
          animationsEnabled={animationsEnabled}
          onSignalWave={handleSignalWave}
        />

        {/* Project Detail Modal */}
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </MotionConfig>
  );
}
