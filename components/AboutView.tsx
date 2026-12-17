'use client';

import { ArrowUpRight, Music } from 'lucide-react';
import {
  DEVELOPER_PROFILE,
  ENGINEERING_PILLARS,
  SOCIAL_DIRECTORY,
  type CreativeRelease,
} from '@/lib/portfolio-data';
import { ReactiveCard, ReactiveCardGroup } from './ReactiveCardGrid';

interface AboutViewProps {
  animationsEnabled: boolean;
  releases: CreativeRelease[];
}

export default function AboutView({
  animationsEnabled,
  releases,
}: AboutViewProps) {
  return (
    <section
      aria-label="About, Creative Work and Profile Links"
      className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-14 flex flex-col gap-10"
    >
      {/* Balanced 12-Column Editorial Split hovering over continuous halftone stage (no stickman rig card) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-8">
        <div className="lg:col-span-6 rounded-2xl bg-white/92 dark:bg-[#101012]/94 p-6 sm:p-8 float-surface flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium text-[#C8370E] dark:text-[#FF5A26]">
              {DEVELOPER_PROFILE.handle} · {DEVELOPER_PROFILE.aurHandle} · {DEVELOPER_PROFILE.alias}
            </p>

            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white [text-wrap:balance]">
              {DEVELOPER_PROFILE.fullName}
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              I&apos;m a 13-year-old student and self-taught developer from Kalyan (West), Maharashtra, India. After wrapping up Kotlin &amp; Jetpack Compose work in Expressive-Glass, I shifted focus to building ARK-OS in Swift on Linux, TypeScript Remotion animations, and synth-pop music videos — just because I can.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="hairline-fade" aria-hidden="true" />
            <dl className="grid grid-cols-3 gap-4">
              {DEVELOPER_PROFILE.metrics.map((metric) => (
                <div key={metric.label} className="flex flex-col gap-0.5">
                  <dt className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {metric.label}
                  </dt>
                  <dd className="font-mono text-sm sm:text-base font-semibold tabular-nums text-zinc-950 dark:text-white">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <ReactiveCardGroup
          colsSm={1}
          colsMd={1}
          colsLg={1}
          animationsEnabled={animationsEnabled}
          className="lg:col-span-6 flex flex-col gap-4"
        >
          {ENGINEERING_PILLARS.map((pillar, idx) => (
            <ReactiveCard
              key={pillar.index}
              index={idx}
              revealDelay={idx * 0.04}
              surfaceClassName="bg-white/92 dark:bg-[#101012]/94 p-5"
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-xs font-semibold pt-1 text-[#C8370E] dark:text-[#FF5A26]">
                  {pillar.index}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-base sm:text-lg font-semibold text-zinc-950 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {pillar.summary}
                  </p>
                </div>
              </div>
            </ReactiveCard>
          ))}
        </ReactiveCardGroup>
      </div>

      {/* Creative & Music Work + Reactive Social Directory hovering above halftone floor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 rounded-2xl bg-white/92 dark:bg-[#101012]/94 p-5 sm:p-6 float-surface flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#C8370E] dark:text-[#FF5A26]">
              <Music className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ARKHandlesIt · Music &amp; Animation</span>
            </div>
            <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Original Synth-Pop &amp; Animated Videos
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Lyricist, developer, and animator pairing synth-pop songs on YouTube (@HandleITP) with TypeScript Remotion compositions in ARKHandlesMusic.
            </p>
          </div>

          <div className="flex flex-col">
            {releases.map((track) => (
              <div key={track.id} className="flex flex-col">
                <div className="hairline-fade" aria-hidden="true" />
                <a
                  href={track.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group py-3.5 flex flex-col gap-1 rounded-xl px-2.5 -mx-2.5 hover:bg-zinc-200/55 dark:hover:bg-white/[0.05] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-zinc-950 dark:text-white group-hover:text-[#C8370E] dark:group-hover:text-[#FF5A26] transition-colors">
                      {track.title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      <span>{track.platform}</span>
                      <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">
                    {track.note}
                  </span>
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white/92 dark:bg-[#101012]/94 p-5 sm:p-6 float-surface flex flex-col gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Public Profiles &amp; Organizations
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Official GitHub profiles, animation repos, YouTube, Reddit, and Instagram (@aarav.kharade).
            </p>
          </div>

          <ReactiveCardGroup
            colsSm={1}
            colsMd={2}
            colsLg={2}
            animationsEnabled={animationsEnabled}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
          >
            {SOCIAL_DIRECTORY.map((item, idx) => (
              <ReactiveCard
                key={item.platform}
                index={idx}
                revealDelay={Math.min(0.2, idx * 0.03)}
                surfaceClassName="rounded-xl bg-zinc-50/95 dark:bg-[#141417]/95 p-3.5"
              >
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full items-start justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {item.platform}
                    </span>
                    <span className="font-mono text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white truncate">
                      {item.handle}
                    </span>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">
                      {item.detail}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-[#C8370E] dark:group-hover:text-[#FF5A26] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </ReactiveCard>
            ))}
          </ReactiveCardGroup>
        </div>
      </div>
    </section>
  );
}
