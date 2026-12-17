'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, X } from 'lucide-react';
import type { ProjectItem } from '@/lib/portfolio-data';
import { MagneticButton } from './HighCraftUI';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 8, scale: 0.97, filter: 'blur(8px)' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[86vh] w-full max-w-xl overflow-y-auto bg-white dark:bg-[#101218] p-6 sm:p-8 float-surface"
          >
            {/* Header + Top-Right X Close Button */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>{project.repo}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.status}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.language}</span>
                </div>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white cel-heading-ink"
                >
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white dark:bg-white/[0.08] text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white float-pill cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Project Summary */}
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>

            {/* Stack Tags */}
            <div className="mt-5 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-zinc-100/90 dark:bg-white/[0.06] px-3 py-1 font-mono text-xs text-zinc-800 dark:text-zinc-200 border border-zinc-900/15 dark:border-white/15"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Unified ARK-OS 16-Subsystem Directory when applicable */}
            {project.subsystems && project.subsystems.length > 0 && (
              <div className="mt-6">
                <h4 className="text-xs font-semibold tracking-wide text-zinc-600 dark:text-zinc-400">
                  Unified Subsystems ({project.subsystems.length} Repositories)
                </h4>
                <div className="mt-2.5 grid max-h-56 grid-cols-1 sm:grid-cols-2 gap-2 overflow-y-auto rounded-xl bg-zinc-100/80 dark:bg-white/[0.04] p-3 border border-zinc-900/15 dark:border-white/15">
                  {project.subsystems.map((sub) => (
                    <a
                      key={sub.name}
                      href={`https://github.com/ARK-OS-Swift-and-Linux/${sub.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col gap-0.5 rounded-lg bg-white dark:bg-[#0B0B0D] p-2.5 hover:border-[var(--accent)] border border-zinc-900/10 dark:border-white/10 transition-colors"
                    >
                      <span className="font-mono text-xs font-semibold text-[var(--accent)] truncate">
                        {sub.name}
                      </span>
                      <span className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                        {sub.summary}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Single Action: Link to GitHub (no Done button; backdrop click closes modal) */}
            <div className="mt-6 flex flex-col gap-4">
              <div className="hairline-fade" aria-hidden="true" />
              <div className="flex items-center justify-end">
                <MagneticButton
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold float-cta cel-btn-ink"
                >
                  <span>Link to GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </MagneticButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
