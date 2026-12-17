'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowUpRight, Code2 } from 'lucide-react';
import {
  CATEGORY_COLOR_MAP,
  DEVELOPER_PROFILE,
  HERO_INTERACTIVE_KEYWORDS,
  type HeroKeywordSpec,
  type PortfolioView,
  type ProjectItem,
  type ThemeMode,
} from '@/lib/portfolio-data';
import { InteractiveHeadlineWord } from './KineticText';
import DeskCoder3D from './DeskCoder3D';
import { MagneticButton } from './HighCraftUI';
import { ReactiveCard, ReactiveCardGroup } from './ReactiveCardGrid';
import WaveReactive from './WaveReactive';

interface HeroViewProps {
  theme: ThemeMode;
  animationsEnabled: boolean;
  accentColor: string;
  projects: ProjectItem[];
  activeKeyword: string | null;
  onKeywordHover: (id: string | null) => void;
  onKeywordClick: (spec: HeroKeywordSpec) => void;
  onNavigate: (view: PortfolioView) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export default function HeroView({
  theme,
  animationsEnabled,
  accentColor,
  projects,
  activeKeyword,
  onKeywordHover,
  onKeywordClick,
  onNavigate,
  onSelectProject,
}: HeroViewProps) {
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const syncScroll = () => {
      if (window.scrollY > 28) {
        setHasScrolled(true);
      } else {
        setHasScrolled(false);
      }
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, []);

  const activeSpec = activeKeyword ? HERO_INTERACTIVE_KEYWORDS[activeKeyword] : null;
  const featured = projects.filter((p) => p.featured).slice(0, 3);

  return (
    <div className="smart-shell flex flex-col">
      {/* Enlarged Full-Viewport Hero filling initial screen cleanly */}
      <section
        aria-label="Introduction"
        className="relative flex min-h-[calc(100svh-5.25rem)] flex-col justify-center py-4 sm:py-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 xl:gap-12">
          <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center gap-6 py-1">
            <div className="flex flex-col gap-5">
              <h1 className="font-display text-[clamp(2.25rem,3.9vw,4.15rem)] font-semibold leading-[1.24] tracking-[-0.025em] text-zinc-950 dark:text-white cel-heading-ink [text-wrap:balance]">
                Building{' '}
                <span className="inline-flex items-baseline whitespace-nowrap">
                  <InteractiveHeadlineWord
                    spec={HERO_INTERACTIVE_KEYWORDS.swift}
                    isActive={activeKeyword === 'swift'}
                    onActivate={onKeywordHover}
                    onSelect={onKeywordClick}
                  />
                  <span>,</span>
                </span>{' '}
                <InteractiveHeadlineWord
                  spec={HERO_INTERACTIVE_KEYWORDS.motion}
                  isActive={activeKeyword === 'motion'}
                  onActivate={onKeywordHover}
                  onSelect={onKeywordClick}
                />{' '}
                visuals &amp;{' '}
                <InteractiveHeadlineWord
                  spec={HERO_INTERACTIVE_KEYWORDS.opensource}
                  isActive={activeKeyword === 'opensource'}
                  onActivate={onKeywordHover}
                  onSelect={onKeywordClick}
                />{' '}
                tools.
              </h1>

              {/* Fixed-height summary box prevents headline reflow & hover glitches when swapping bio vs keyword summaries */}
              <div className="h-[8.5rem] sm:h-[7.5rem] lg:h-[8.5rem] flex items-start pt-1">
                <AnimatePresence mode="wait">
                  {activeSpec ? (
                    <motion.p
                      key={activeSpec.id}
                      initial={
                        animationsEnabled
                          ? { opacity: 0, y: 6, filter: 'blur(6px)' }
                          : false
                      }
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={
                        animationsEnabled
                          ? { opacity: 0, y: -5, filter: 'blur(5px)' }
                          : { opacity: 0 }
                      }
                      transition={{
                        duration: animationsEnabled ? 0.2 : 0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="text-sm sm:text-base lg:text-lg text-zinc-800 dark:text-zinc-200 leading-relaxed max-w-2xl"
                    >
                      <span className="font-semibold text-[var(--accent)]">
                        {CATEGORY_COLOR_MAP[activeSpec.category].label}:
                      </span>{' '}
                      {activeSpec.summary}
                    </motion.p>
                  ) : (
                    <motion.p
                      key="default-bio"
                      initial={
                        animationsEnabled
                          ? { opacity: 0, y: 6, filter: 'blur(6px)' }
                          : false
                      }
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={
                        animationsEnabled
                          ? { opacity: 0, y: -5, filter: 'blur(5px)' }
                          : { opacity: 0 }
                      }
                      transition={{
                        duration: animationsEnabled ? 0.2 : 0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="text-sm sm:text-base lg:text-lg text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-2xl"
                    >
                      {DEVELOPER_PROFILE.bio} Hover the underlined words to ride the halftone wave.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Cel-Shaded Hand-Inked CTA Pair reacting to canvas & theme waves */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <WaveReactive animationsEnabled={animationsEnabled}>
                <MagneticButton
                  animationsEnabled={animationsEnabled}
                  onClick={() => onNavigate('work')}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm sm:text-base font-semibold float-cta cel-btn-ink cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
              </WaveReactive>

              <WaveReactive animationsEnabled={animationsEnabled}>
                <MagneticButton
                  animationsEnabled={animationsEnabled}
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 rounded-full bg-white/95 dark:bg-[#101218]/95 px-5 py-3 text-sm sm:text-base font-medium text-zinc-950 dark:text-zinc-100 float-pill cel-btn-ink cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>About, Channel &amp; Links</span>
                </MagneticButton>
              </WaveReactive>
            </div>
          </div>

          {/* Right Column: Dynamic-resolution 3D 54-bone BasePerson typing code (non-colliding stationary full desk frame) */}
          <div className="lg:col-span-6 xl:col-span-7">
            <WaveReactive animationsEnabled={animationsEnabled} strengthMultiplier={0.55}>
              <DeskCoder3D
                theme={theme}
                animationsEnabled={animationsEnabled}
                accentColor={accentColor}
              />
            </WaveReactive>
          </div>
        </div>
      </section>

      {/* Active & Featured Open Source — Revealed smoothly with blur-in as the user scrolls past the fold */}
      <motion.section
        aria-label="Featured Repositories"
        aria-hidden={!hasScrolled}
        initial={false}
        animate={
          hasScrolled
            ? { opacity: 1, y: 0, filter: 'blur(0px)' }
            : { opacity: 0, y: 36, filter: animationsEnabled ? 'blur(8px)' : 'blur(0px)' }
        }
        transition={{
          duration: animationsEnabled ? 0.36 : 0,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={`flex flex-col gap-6 pt-6 pb-14 ${
          hasScrolled ? 'pointer-events-auto' : 'pointer-events-none select-none'
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white cel-heading-ink">
              Active Open-Source Work
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              ARK-OS Swift-on-Linux (16 unified subsystems), Remotion BasePerson 3D rig, and aPhysics engine.
            </p>
          </div>

          <WaveReactive animationsEnabled={animationsEnabled}>
            <MagneticButton
              animationsEnabled={animationsEnabled}
              onClick={() => onNavigate('work')}
              className="inline-flex items-center gap-1 rounded-full bg-white/95 dark:bg-[#101218]/95 px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--accent)] float-pill cel-btn-ink whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>All {projects.length} items</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </MagneticButton>
          </WaveReactive>
        </div>

        <ReactiveCardGroup
          colsSm={1}
          colsMd={3}
          colsLg={3}
          animationsEnabled={animationsEnabled}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {featured.map((project, idx) => {
            const cat = CATEGORY_COLOR_MAP[project.category];
            return (
              <ReactiveCard
                key={project.id}
                index={idx}
                revealDelay={idx * 0.04}
                surfaceClassName="p-6"
              >
                <article className="flex h-full flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {cat.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.status}</span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-zinc-950 dark:text-white cel-heading-ink">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {project.tagline}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="hairline-fade" aria-hidden="true" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400 truncate">
                        {project.language}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex items-center gap-1 rounded-full bg-zinc-100/95 dark:bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:text-[var(--accent)] dark:text-zinc-100 dark:hover:text-[var(--accent)] float-pill cel-btn-ink cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </ReactiveCard>
            );
          })}
        </ReactiveCardGroup>
      </motion.section>
    </div>
  );
}
