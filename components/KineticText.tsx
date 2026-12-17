'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import type { HeroKeywordSpec } from '@/lib/portfolio-data';

interface InteractiveHeadlineWordProps {
  spec: HeroKeywordSpec;
  isActive: boolean;
  onActivate: (id: string | null) => void;
  onSelect: (spec: HeroKeywordSpec) => void;
}

export function InteractiveHeadlineWord({
  spec,
  isActive,
  onActivate,
  onSelect,
}: InteractiveHeadlineWordProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const letters = Array.from(spec.word);

  return (
    <button
      type="button"
      onMouseEnter={() => onActivate(spec.id)}
      onMouseLeave={() => {
        onActivate(null);
        setHoveredIndex(null);
      }}
      onFocus={() => onActivate(spec.id)}
      onBlur={() => onActivate(null)}
      onClick={() => onSelect(spec)}
      aria-label={`Interactive keyword: ${spec.word} — ${spec.summary}`}
      className={`group relative inline-flex items-baseline font-display italic font-semibold cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8370E] dark:focus-visible:ring-[#FF5A26] transition-colors duration-150 ${
        isActive
          ? 'text-[#C8370E] dark:text-[#FF5A26]'
          : 'text-zinc-950 dark:text-white'
      }`}
    >
      <span className="inline-flex items-baseline">
        {letters.map((char, idx) => {
          const distance = hoveredIndex === null ? 99 : Math.abs(hoveredIndex - idx);
          const lift = distance === 0 ? -5 : distance === 1 ? -2.5 : isActive ? -1.5 : 0;
          return (
            <motion.span
              key={`${spec.id}-${idx}`}
              onMouseEnter={() => setHoveredIndex(idx)}
              animate={{
                y: lift,
                scale: distance === 0 ? 1.07 : 1,
              }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              className="inline-block will-change-transform"
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          );
        })}
      </span>
      <motion.span
        aria-hidden="true"
        animate={{
          scaleX: isActive ? 1 : 0.92,
          opacity: isActive ? 1 : 0.45,
        }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className={`absolute left-0 right-0 -bottom-0.5 h-[2px] origin-left rounded-full ${
          isActive
            ? 'bg-[#C8370E] dark:bg-[#FF5A26]'
            : 'bg-zinc-400 dark:bg-zinc-600'
        }`}
      />
    </button>
  );
}

interface KineticBrandMarkProps {
  text: string;
}

export function KineticBrandMark({ text }: KineticBrandMarkProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="inline-flex items-center gap-1.5 font-display font-semibold tracking-tight"
    >
      <motion.span
        animate={{ letterSpacing: hovered ? '0.015em' : '-0.02em' }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {text}
      </motion.span>
    </span>
  );
}
