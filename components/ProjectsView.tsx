'use client';

import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  CATEGORY_COLOR_MAP,
  type ProjectCategory,
  type ProjectItem,
} from '@/lib/portfolio-data';
import { filterProjects } from '@/lib/portfolio-logic';
import GitHubPreviewCard from './GitHubPreviewCard';
import { GlidingTabPill, MagneticButton } from './HighCraftUI';
import { ReactiveCard, ReactiveCardGroup } from './ReactiveCardGrid';

interface ProjectsViewProps {
  projects: ProjectItem[];
  animationsEnabled: boolean;
  category: ProjectCategory;
  onCategoryChange: (next: ProjectCategory) => void;
  onSelectProject: (project: ProjectItem) => void;
}

const FILTER_TABS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Works' },
  { id: 'systems', label: 'OS & Systems' },
  { id: 'graphics', label: 'Remotion & 3D' },
  { id: 'tooling', label: 'Tools & Audio' },
];

export default function ProjectsView({
  projects,
  animationsEnabled,
  category,
  onCategoryChange,
  onSelectProject,
}: ProjectsViewProps) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(
    () => filterProjects(projects, category, query),
    [projects, category, query],
  );

  const activeCount = useMemo(
    () =>
      projects.filter(
        (p) => p.status.startsWith('Active') || p.status === 'In Development',
      ).length,
    [projects],
  );
  const archivedCount = useMemo(
    () => projects.filter((p) => p.status === 'Archived').length,
    [projects],
  );

  const isExpanded = searchOpen || query.length > 0;

  const openSearch = () => {
    setSearchOpen(true);
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  };

  return (
    <section
      aria-label="GitHub Projects"
      className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-14"
    >
      {/* Header & Monochrome Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-[#C8370E] dark:text-[#FF5A26]">
            @Aarav90-cpu · ARK-OS-Swift-and-Linux · ARKHandlesMusic
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white [text-wrap:balance]">
            Projects &amp; Open-Source Works
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl">
            Live GitHub OpenGraph link previews extracted per repository. ARK-OS unifies all 16 subsystem repos under one operating system entry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400 font-mono tabular-nums shrink-0 rounded-full bg-white/88 dark:bg-[#101012]/90 px-4 py-2 float-pill">
          <span>{projects.length} entries</span>
          <span aria-hidden="true">·</span>
          <span>{activeCount} active</span>
          <span aria-hidden="true">·</span>
          <span>{archivedCount} archived</span>
        </div>
      </div>

      <div className="hairline-fade" aria-hidden="true" />

      {/* #4 Gliding Filter Dock & #8 Expanding Search Pill hovering above halftone floor */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter repositories by category"
          className="inline-flex flex-wrap items-center gap-1 rounded-full bg-white/88 dark:bg-[#101012]/92 p-1 float-pill"
        >
          {FILTER_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <GlidingTabPill
                key={tab.id}
                role="tab"
                ariaSelected={active}
                active={active}
                layoutId="project-category-pill"
                animationsEnabled={animationsEnabled}
                onClick={() => onCategoryChange(tab.id)}
                pillClassName="bg-zinc-950/6 dark:bg-white/14 shadow-xs"
                className={`px-3.5 py-1.5 text-xs font-medium ${
                  active
                    ? 'text-zinc-950 dark:text-white font-semibold'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#C8370E] dark:bg-[#FF5A26]"
                  />
                )}
                <span>{tab.label}</span>
              </GlidingTabPill>
            );
          })}
        </div>

        {/* #8 Search Expand: compact pill unrolls smoothly into full search input */}
        <div className="flex items-center justify-end">
          <motion.div
            layout
            transition={
              animationsEnabled
                ? { type: 'spring', stiffness: 420, damping: 32 }
                : { duration: 0 }
            }
            className={`relative flex items-center overflow-hidden rounded-full bg-white/92 dark:bg-[#101012]/95 float-pill ${
              isExpanded ? 'w-full sm:w-72' : 'w-auto'
            }`}
          >
            {!isExpanded ? (
              <button
                type="button"
                data-testid="search-expand-trigger"
                onClick={openSearch}
                aria-label="Search repositories"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white cursor-pointer whitespace-nowrap"
              >
                <Search
                  className="h-3.5 w-3.5 text-[#C8370E] dark:text-[#FF5A26]"
                  aria-hidden="true"
                />
                <span>Search</span>
              </button>
            ) : (
              <motion.div
                initial={animationsEnabled ? { opacity: 0, filter: 'blur(4px)' } : false}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.18 }}
                className="flex w-full items-center"
              >
                <label htmlFor="project-search" className="sr-only">
                  Filter repositories by keyword or language
                </label>
                <Search
                  className="pointer-events-none ml-3.5 h-3.5 w-3.5 shrink-0 text-[#C8370E] dark:text-[#FF5A26]"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  id="project-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onBlur={() => {
                    if (!query.trim()) setSearchOpen(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setQuery('');
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search libark, Remotion, C..."
                  className="w-full bg-transparent px-2.5 py-2 text-xs text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSearchOpen(false);
                  }}
                  aria-label="Clear and close search"
                  className="mr-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-4 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
        Showing {filtered.length} of {projects.length} entries
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-white/92 dark:bg-[#101012]/94 p-10 text-center float-surface">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No entries match your filter.
          </p>
          <MagneticButton
            animationsEnabled={animationsEnabled}
            onClick={() => {
              onCategoryChange('all');
              setQuery('');
              setSearchOpen(false);
            }}
            className="mt-4 inline-flex items-center rounded-full bg-zinc-100 dark:bg-white/10 px-4 py-2 text-xs font-medium text-zinc-900 dark:text-zinc-100 float-pill cursor-pointer"
          >
            Reset Filters
          </MagneticButton>
        </div>
      ) : (
        <ReactiveCardGroup
          colsSm={1}
          colsMd={2}
          colsLg={3}
          animationsEnabled={animationsEnabled}
          className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filtered.map((project, idx) => {
            const catMeta = CATEGORY_COLOR_MAP[project.category];
            return (
              <ReactiveCard
                key={project.id}
                index={idx}
                revealDelay={Math.min(0.24, idx * 0.03)}
                surfaceClassName="overflow-hidden bg-white/94 dark:bg-[#101012]/95"
              >
                <article className="group flex h-full flex-col">
                  <div className="px-3 pt-3">
                    <div className="relative aspect-[2/1] w-full overflow-hidden rounded-xl bg-white dark:bg-zinc-900 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.12)] ring-1 ring-black/5 dark:ring-white/10">
                      <GitHubPreviewCard
                        project={project}
                        animationsEnabled={animationsEnabled}
                      />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span className="font-medium text-zinc-800 dark:text-zinc-200">
                          {catMeta.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{project.status}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{project.license}</span>
                      </div>

                      <h3 className="font-display text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
                        {project.title}
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {project.tagline}
                      </p>
                      {project.subsystems && project.subsystems.length > 0 && (
                        <p className="mt-0.5 text-[11px] font-mono text-[#C8370E] dark:text-[#FF5A26]">
                          Includes {project.subsystems.length} subsystems (libark, sash, sdk...)
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-3">
                      <div className="hairline-fade" aria-hidden="true" />
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate pr-2">
                          {project.language}
                        </span>

                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1 rounded-full bg-zinc-100/90 dark:bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-zinc-900 hover:text-[#C8370E] dark:text-zinc-100 dark:hover:text-[#FF5A26] float-pill cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </ReactiveCard>
            );
          })}
        </ReactiveCardGroup>
      )}
    </section>
  );
}
