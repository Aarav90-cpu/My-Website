'use client';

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

interface HeroViewProps {
  theme: ThemeMode;
  animationsEnabled: boolean;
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
  projects,
  activeKeyword,
  onKeywordHover,
  onKeywordClick,
  onNavigate,
  onSelectProject,
}: HeroViewProps) {
  const activeSpec = activeKeyword ? HERO_INTERACTIVE_KEYWORDS[activeKeyword] : null;
  const featured = projects.filter((p) => p.featured).slice(0, 3);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 sm:px-6 py-8 sm:py-14">
      {/* Split-Screen Editorial Hero hovering above continuous halftone floor */}
      <section aria-label="Introduction" className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 lg:gap-10">
        <div className="lg:col-span-6 flex flex-col justify-between gap-6 py-1">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>{DEVELOPER_PROFILE.handle}</span>
              <span aria-hidden="true">·</span>
              <span>{DEVELOPER_PROFILE.role}</span>
              <span aria-hidden="true">·</span>
              <span>{DEVELOPER_PROFILE.location}</span>
            </div>

            <h1 className="font-display text-[clamp(2.05rem,3.6vw,3.15rem)] font-semibold leading-[1.09] tracking-[-0.03em] text-zinc-950 dark:text-white [text-wrap:balance]">
              Building{' '}
              <span className="whitespace-nowrap">
                <InteractiveHeadlineWord
                  spec={HERO_INTERACTIVE_KEYWORDS.swift}
                  isActive={activeKeyword === 'swift'}
                  onActivate={onKeywordHover}
                  onSelect={onKeywordClick}
                />
                ,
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

            <div className="min-h-[3.5rem] flex items-center">
              <AnimatePresence mode="wait">
                {activeSpec ? (
                  <motion.p
                    key={activeSpec.id}
                    initial={animationsEnabled ? { opacity: 0, y: 6, filter: 'blur(8px)' } : false}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={animationsEnabled ? { opacity: 0, y: -4, filter: 'blur(6px)' } : { opacity: 0 }}
                    transition={{ duration: animationsEnabled ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
                    className="text-sm sm:text-base text-zinc-800 dark:text-zinc-200 leading-relaxed max-w-xl"
                  >
                    <span className="font-semibold text-[#C8370E] dark:text-[#FF5A26]">
                      {CATEGORY_COLOR_MAP[activeSpec.category].label}:
                    </span>{' '}
                    {activeSpec.summary}
                  </motion.p>
                ) : (
                  <motion.p
                    key="default-bio"
                    initial={animationsEnabled ? { opacity: 0, y: 6, filter: 'blur(8px)' } : false}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={animationsEnabled ? { opacity: 0, y: -4, filter: 'blur(6px)' } : { opacity: 0 }}
                    transition={{ duration: animationsEnabled ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
                    className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl"
                  >
                    {DEVELOPER_PROFILE.bio} Hover the italic words to explore each discipline.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* #3 Magnetic Floating CTA Pair casting directional shadows onto the halftone stage */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MagneticButton
              animationsEnabled={animationsEnabled}
              onClick={() => onNavigate('work')}
              className="inline-flex items-center gap-2 rounded-full bg-[#C8370E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#AD2E0A] dark:bg-[#FF5A26] dark:text-zinc-950 dark:hover:bg-[#FF6E40] float-cta cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8370E] dark:focus-visible:ring-[#FF5A26]"
            >
              <span>Explore Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>

            <MagneticButton
              animationsEnabled={animationsEnabled}
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-2 rounded-full bg-white/90 dark:bg-[#101012]/92 px-5 py-2.5 text-sm font-medium text-zinc-900 hover:bg-white dark:text-zinc-100 dark:hover:bg-[#17171B] float-pill cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8370E] dark:focus-visible:ring-[#FF5A26]"
            >
              <Code2 className="h-4 w-4 text-[#C8370E] dark:text-[#FF5A26]" aria-hidden="true" />
              <span>About, Music &amp; Links</span>
            </MagneticButton>
          </div>
        </div>

        {/* Right Column: Real 3D 54-bone BasePerson ("the guy") at Desk typing live code */}
        <div className="lg:col-span-6">
          <DeskCoder3D theme={theme} animationsEnabled={animationsEnabled} />
        </div>
      </section>

      {/* Full-Width 3-Column Floating Profile Snapshot Tiles hovering over the halftone floor */}
      <section aria-label="Profile Snapshot">
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {DEVELOPER_PROFILE.metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col gap-1 rounded-2xl bg-white/90 dark:bg-[#101012]/92 px-5 py-4 float-surface"
            >
              <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {metric.label}
              </dt>
              <dd className="font-mono text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-zinc-950 dark:text-white">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Active & Featured Open Source — Sympathetic Reactive 3-Card Bento Grid */}
      <section aria-label="Featured Repositories" className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Active Open-Source Work
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              ARK-OS Swift-on-Linux (16 unified subsystems), Remotion BasePerson 3D rig, and aPhysics engine.
            </p>
          </div>

          <MagneticButton
            animationsEnabled={animationsEnabled}
            onClick={() => onNavigate('work')}
            className="inline-flex items-center gap-1 rounded-full bg-white/90 dark:bg-[#101012]/92 px-4 py-2 text-xs sm:text-sm font-medium text-[#C8370E] hover:text-[#9D2A09] dark:text-[#FF5A26] dark:hover:text-[#FF7A50] float-pill whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>All {projects.length} items</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </MagneticButton>
        </div>

        <ReactiveCardGroup
          colsSm={1}
          colsMd={3}
          colsLg={3}
          animationsEnabled={animationsEnabled}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {featured.map((project, idx) => {
            const cat = CATEGORY_COLOR_MAP[project.category];
            return (
              <ReactiveCard
                key={project.id}
                index={idx}
                revealDelay={idx * 0.05}
                surfaceClassName="bg-white/94 dark:bg-[#101012]/95 p-5"
              >
                <article className="flex h-full flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        {cat.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.status}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {project.tagline}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="hairline-fade" aria-hidden="true" />
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                        {project.language}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex items-center gap-1 rounded-full bg-zinc-100/90 dark:bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-zinc-900 hover:text-[#C8370E] dark:text-zinc-100 dark:hover:text-[#FF5A26] float-pill cursor-pointer whitespace-nowrap transition-colors"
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
      </section>
    </div>
  );
}
