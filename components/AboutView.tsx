'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Youtube } from 'lucide-react';
import {
  DEVELOPER_PROFILE,
  ENGINEERING_PILLARS,
  SOCIAL_DIRECTORY,
  type CreativeRelease,
} from '@/lib/portfolio-data';
import { getCachedYouTubeChannel, type YouTubeChannelMeta } from './GitHubPreviewCard';
import { ReactiveCard, ReactiveCardGroup } from './ReactiveCardGrid';
import WaveReactive from './WaveReactive';

interface AboutViewProps {
  animationsEnabled: boolean;
  releases: CreativeRelease[];
}

export default function AboutView({ animationsEnabled }: AboutViewProps) {
  const [channelMeta, setChannelMeta] = useState<YouTubeChannelMeta>(() =>
    getCachedYouTubeChannel(),
  );

  useEffect(() => {
    let cancelled = false;
    fetch('/api/youtube-channel')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: YouTubeChannelMeta | null) => {
        if (!cancelled && data?.ogImage) {
          setChannelMeta(data);
        }
      })
      .catch(() => {
        // Retain verified seed YouTube channel avatar
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      aria-label="About, Creative Channel and Profile Links"
      className="smart-shell py-8 sm:py-12 flex flex-col gap-8"
    >
      {/* Top 12-Column Symmetric Split (items-stretch eliminates vertical dead space) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-6">
        <WaveReactive animationsEnabled={animationsEnabled} className="lg:col-span-6 h-full">
          <div className="h-full p-6 sm:p-8 float-surface flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <p className="text-xs font-semibold font-mono text-[var(--accent)]">
                {DEVELOPER_PROFILE.handle} · {DEVELOPER_PROFILE.aurHandle} ·{' '}
                {DEVELOPER_PROFILE.alias}
              </p>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white cel-heading-ink [text-wrap:balance]">
                {DEVELOPER_PROFILE.fullName}
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                Student and self-taught developer from Kalyan (West), Maharashtra, India. After
                wrapping up Kotlin &amp; Jetpack Compose work in Expressive-Glass, I shifted focus
                to building ARK-OS in Swift on Linux, TypeScript Remotion animations, and synth-pop
                music videos — just because I can.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="hairline-fade" aria-hidden="true" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                    Primary Focus
                  </span>
                  <span className="font-mono font-semibold text-zinc-950 dark:text-white">
                    Swift on Linux · Remotion 3D
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                    Location &amp; Timezone
                  </span>
                  <span className="font-mono font-semibold text-zinc-950 dark:text-white">
                    Kalyan, India · IST
                  </span>
                </div>
              </div>
            </div>
          </div>
        </WaveReactive>

        <ReactiveCardGroup
          colsSm={1}
          colsMd={1}
          colsLg={1}
          animationsEnabled={animationsEnabled}
          className="lg:col-span-6 grid grid-cols-1 gap-4 h-full"
        >
          {ENGINEERING_PILLARS.map((pillar, idx) => (
            <ReactiveCard
              key={pillar.index}
              index={idx}
              revealDelay={idx * 0.04}
              surfaceClassName="p-5"
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-xs font-bold pt-1 text-[var(--accent)]">
                  {pillar.index}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-base sm:text-lg font-semibold text-zinc-950 dark:text-white cel-heading-ink">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {pillar.summary}
                  </p>
                </div>
              </div>
            </ReactiveCard>
          ))}
        </ReactiveCardGroup>
      </div>

      {/* Balanced Bottom Row: Single Stretched Clickable Channel Card w/ Live Avatar matching Directory Height */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-6">
        <WaveReactive animationsEnabled={animationsEnabled} className="lg:col-span-5 h-full">
          <a
            href={channelMeta.channelUrl || DEVELOPER_PROFILE.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col justify-between gap-6 p-6 sm:p-7 float-surface hover:border-[var(--accent)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-full border-2 border-zinc-950 dark:border-zinc-100 bg-transparent shadow-[3px_3.5px_0_#09090B] dark:shadow-[3px_3.5px_0_#000]">
                  <Image
                    src={channelMeta.ogImage || DEVELOPER_PROFILE.youtubeAvatarUrl}
                    alt={`${DEVELOPER_PROFILE.youtubeHandle} YouTube channel portrait`}
                    fill
                    sizes="80px"
                    referrerPolicy="no-referrer"
                    className="object-cover rounded-full transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-col gap-1 min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold font-mono text-[var(--accent)]">
                    <Youtube className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{DEVELOPER_PROFILE.youtubeHandle}</span>
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white cel-heading-ink group-hover:text-[var(--accent)] transition-colors">
                    Original Synth-Pop &amp; Visuals
                  </h3>
                </div>
              </div>

              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full float-cta">
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="flex flex-col gap-4">
              <p className="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                Dedicated YouTube home for original synth-pop releases, cel-shaded 3D Remotion
                storytelling, and character animation reels starring BasePerson.
              </p>

              <div className="flex flex-wrap gap-2">
                {['Synth-Pop Audio', 'Remotion 3D', '54-Bone BasePerson', 'Cel & Halftone'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-zinc-100/90 dark:bg-white/[0.06] px-3 py-1 font-mono text-[11px] font-medium text-zinc-800 dark:text-zinc-200 border border-zinc-900/15 dark:border-white/15"
                    >
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="hairline-fade" aria-hidden="true" />
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-[var(--accent)]">
                <span className="font-mono">@HandleITP · YouTube Channel</span>
                <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Open Channel</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </a>
        </WaveReactive>

        <WaveReactive animationsEnabled={animationsEnabled} className="lg:col-span-7 h-full">
          <div className="h-full p-5 sm:p-6 float-surface flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white cel-heading-ink">
                Public Profiles &amp; Organizations
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Official GitHub profiles, animation repos, YouTube, Reddit, and Instagram
                (@aarav.kharade).
              </p>
            </div>

            <ReactiveCardGroup
              colsSm={1}
              colsMd={2}
              colsLg={2}
              animationsEnabled={animationsEnabled}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1"
            >
              {SOCIAL_DIRECTORY.map((item, idx) => (
                <ReactiveCard
                  key={item.platform}
                  index={idx}
                  revealDelay={Math.min(0.2, idx * 0.03)}
                  surfaceClassName="p-3.5"
                >
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full items-start justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        {item.platform}
                      </span>
                      <span className="font-mono text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white truncate">
                        {item.handle}
                      </span>
                      <span className="text-xs text-zinc-700 dark:text-zinc-300">
                        {item.detail}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </ReactiveCard>
              ))}
            </ReactiveCardGroup>
          </div>
        </WaveReactive>
      </div>
    </section>
  );
}
