'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { GitBranch } from 'lucide-react';
import type { ProjectItem } from '@/lib/portfolio-data';
import { resolveGitHubRepoSlug, type GitHubOpenGraphMeta } from '@/lib/github-og';

interface GitHubPreviewCardProps {
  project: ProjectItem;
  animationsEnabled: boolean;
}

const CLIENT_OG_CACHE = new Map<string, GitHubOpenGraphMeta>();

export default function GitHubPreviewCard({
  project,
  animationsEnabled,
}: GitHubPreviewCardProps) {
  const fallbackSlug = resolveGitHubRepoSlug(project.repo) ?? 'Aarav90-cpu/fetchIt';
  const [ogMeta, setOgMeta] = useState<GitHubOpenGraphMeta>(
    () =>
      CLIENT_OG_CACHE.get(project.repo) ?? {
        slug: fallbackSlug,
        ogImage: `https://opengraph.githubassets.com/1/${fallbackSlug}`,
        ogTitle: project.repo,
        ogDescription: project.tagline,
        repoUrl: project.githubUrl,
        source: 'fallback',
      },
  );
  const [imageReady, setImageReady] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (CLIENT_OG_CACHE.has(project.repo)) {
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    fetch(`/api/github-og?repo=${encodeURIComponent(project.repo)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GitHubOpenGraphMeta | null) => {
        if (cancelled || !data?.ogImage) return;
        CLIENT_OG_CACHE.set(project.repo, data);
        setOgMeta(data);
      })
      .catch(() => {
        // Keep deterministic fallback slug OpenGraph image
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [project.repo]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-zinc-100 dark:bg-[#0B0B0D]">
      {/* #5 Skeleton Handoff: architectural monochrome shimmer resolves seamlessly into the GitHub preview */}
      {!imageReady && !imageError && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 flex flex-col justify-between p-4 bg-gradient-to-br from-zinc-200/80 via-zinc-100 to-zinc-200/70 dark:from-zinc-900 dark:via-[#121215] dark:to-zinc-900/90"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-3 w-28 rounded-full bg-zinc-300/80 dark:bg-white/10 animate-pulse" />
            <div className="h-3 w-12 rounded-full bg-[#C8370E]/20 dark:bg-[#FF5A26]/25 animate-pulse" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-3/4 rounded-md bg-zinc-300/80 dark:bg-white/10 animate-pulse" />
            <div className="h-3 w-1/2 rounded-md bg-zinc-300/60 dark:bg-white/[0.06] animate-pulse" />
          </div>
        </div>
      )}

      {imageError ? (
        <div className="flex h-full w-full flex-col justify-between p-4 bg-gradient-to-br from-zinc-100 to-zinc-200/70 dark:from-[#121215] dark:to-[#09090B]">
          <div className="flex items-center gap-2 text-xs font-mono text-[#C8370E] dark:text-[#FF5A26]">
            <GitBranch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{ogMeta.slug}</span>
          </div>
          <pre className="overflow-hidden text-[11px] font-mono leading-relaxed text-zinc-700 dark:text-zinc-300 line-clamp-3">
            {project.demoSnippet}
          </pre>
        </div>
      ) : (
        <motion.div
          initial={false}
          animate={{
            opacity: imageReady ? 1 : 0,
            filter: imageReady || !animationsEnabled ? 'blur(0px)' : 'blur(8px)',
            scale: imageReady || !animationsEnabled ? 1 : 1.02,
          }}
          transition={{ duration: animationsEnabled ? 0.35 : 0, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-full w-full"
        >
          <Image
            src={ogMeta.ogImage}
            alt={`GitHub repository social preview for ${ogMeta.slug}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            referrerPolicy="no-referrer"
            onLoad={() => setImageReady(true)}
            onError={() => setImageError(true)}
            className="object-contain object-center transition-transform duration-500 group-hover:scale-[1.02] dark:brightness-[0.95] dark:contrast-[1.03]"
          />
        </motion.div>
      )}
    </div>
  );
}
