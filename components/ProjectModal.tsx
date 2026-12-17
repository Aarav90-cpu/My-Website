'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, ExternalLink, Globe, X } from 'lucide-react';
import type { ProjectItem } from '@/lib/portfolio-data';
import { MagneticButton } from './HighCraftUI';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const handleCopySnippet = async (snippet: string) => {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 14, scale: 0.96, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 10, scale: 0.97, filter: 'blur(10px)' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white dark:bg-[#101012] p-6 sm:p-8 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.45)] dark:shadow-[0_32px_90px_-14px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                  <span
                    className="h-2 w-2 rounded-full bg-[#C8370E] dark:bg-[#FF5A26]"
                    aria-hidden="true"
                  />
                  <span>{project.repo}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.status}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.license}</span>
                </div>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white"
                >
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close repository details"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 dark:bg-white/[0.08] text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>

            <div className="mt-6">
              <h4 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400">
                Verification &amp; Key Details
              </h4>
              <ul className="mt-3 flex flex-col gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                {project.architectureHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8370E] dark:bg-[#FF5A26]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Unified ARK-OS 16-Subsystem Directory */}
            {project.subsystems && project.subsystems.length > 0 && (
              <div className="mt-6">
                <h4 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400">
                  Unified Organization Subsystems ({project.subsystems.length} Repositories)
                </h4>
                <div className="mt-3 grid max-h-60 grid-cols-1 sm:grid-cols-2 gap-2 overflow-y-auto rounded-xl bg-zinc-100/80 dark:bg-white/[0.03] p-3">
                  {project.subsystems.map((sub) => (
                    <a
                      key={sub.name}
                      href={`https://github.com/ARK-OS-Swift-and-Linux/${sub.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col gap-0.5 rounded-lg bg-white dark:bg-[#0B0B0D] p-2.5 hover:bg-zinc-50 dark:hover:bg-white/[0.06] transition-colors"
                    >
                      <span className="font-mono text-xs font-semibold text-[#C8370E] dark:text-[#FF5A26] truncate">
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

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Reference Snippet
                </h4>
                <button
                  type="button"
                  onClick={() => handleCopySnippet(project.demoSnippet)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#C8370E] dark:text-[#FF5A26]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-xl bg-zinc-100/85 dark:bg-[#0B0B0D] p-4 text-xs font-mono leading-relaxed text-zinc-800 dark:text-zinc-200">
                <code>{project.demoSnippet}</code>
              </pre>
            </div>

            <div className="mt-6 flex flex-col gap-4">
              <div className="hairline-fade" aria-hidden="true" />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {project.stack.join(' · ')}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {project.liveUrl && (
                    <MagneticButton
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-white/[0.08] px-4 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-white/[0.15] float-pill"
                    >
                      <Globe className="h-3.5 w-3.5 text-[#C8370E] dark:text-[#FF5A26]" aria-hidden="true" />
                      <span>Live Site</span>
                    </MagneticButton>
                  )}
                  <MagneticButton
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-white/[0.08] px-4 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-white/[0.15] float-pill"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </MagneticButton>
                  <MagneticButton
                    onClick={onClose}
                    className="rounded-full bg-[#C8370E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#AD2E0A] dark:bg-[#FF5A26] dark:text-zinc-950 dark:hover:bg-[#FF6E40] float-cta cursor-pointer"
                  >
                    Done
                  </MagneticButton>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
