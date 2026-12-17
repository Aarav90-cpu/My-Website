'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { HeroKeywordSpec } from '@/lib/portfolio-data';
import { computeMacOSDockMagnification } from '@/lib/portfolio-logic';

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
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [pointerX, setPointerX] = useState<number | null>(null);
  const [centersX, setCentersX] = useState<number[]>([]);
  const letters = useMemo(() => Array.from(spec.word), [spec.word]);

  // Measure transform-invariant unscaled glyph centers using offsetLeft/offsetWidth so spring transforms never cause feedback glitches
  const measureCenters = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return [] as number[];
    const btnLeft = btn.getBoundingClientRect().left;
    const measured: number[] = [];
    for (let i = 0; i < letters.length; i++) {
      const el = letterRefs.current[i];
      if (el) {
        measured.push(btnLeft + el.offsetLeft + el.offsetWidth * 0.5);
      } else {
        measured.push(btnLeft);
      }
    }
    setCentersX(measured);
    return measured;
  }, [letters.length]);

  useEffect(() => {
    measureCenters();
    let mounted = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (mounted) measureCenters();
      });
    }
    const onResize = () => measureCenters();
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mounted = false;
      window.removeEventListener('resize', onResize);
    };
  }, [measureCenters]);

  const dispatchWordWave = (clientX: number, clientY: number, active: boolean, pulse = false) => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(
      new CustomEvent('ark-word-wave', {
        detail: { x: clientX, y: clientY, active, pulse },
      }),
    );
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    onActivate(spec.id);
    measureCenters();
    setPointerX(e.clientX);
    const r = e.currentTarget.getBoundingClientRect();
    dispatchWordWave(r.left + r.width * 0.5, r.top + r.height * 0.5, true, true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (centersX.length !== letters.length) {
      measureCenters();
    }
    setPointerX(e.clientX);
    dispatchWordWave(e.clientX, e.clientY, true, false);
  };

  const handleMouseLeave = () => {
    onActivate(null);
    setPointerX(null);
    dispatchWordWave(0, 0, false, false);
  };

  const transforms = useMemo(
    () =>
      computeMacOSDockMagnification({
        letterCentersX: centersX,
        pointerX,
        sigma: 44,
        maxScaleBonus: 0.22,
        maxLiftPx: 4.5,
        maxOutwardPushPx: 6.5,
      }),
    [centersX, pointerX],
  );

  return (
    <button
      ref={buttonRef}
      type="button"
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onFocus={(e) => {
        onActivate(spec.id);
        const r = e.currentTarget.getBoundingClientRect();
        measureCenters();
        setPointerX(r.left + r.width * 0.5);
        dispatchWordWave(r.left + r.width * 0.5, r.top + r.height * 0.5, true, true);
      }}
      onBlur={() => {
        onActivate(null);
        setPointerX(null);
        dispatchWordWave(0, 0, false, false);
      }}
      onClick={() => onSelect(spec)}
      aria-label={`Interactive keyword: ${spec.word} — ${spec.summary}`}
      className={`group relative inline-flex items-baseline whitespace-nowrap font-handwritten font-bold text-[1.18em] leading-none tracking-[0.01em] cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] transition-colors duration-200 ${
        isActive
          ? 'text-[var(--accent)] cel-heading-ink'
          : 'text-zinc-950 dark:text-white cel-heading-ink'
      }`}
    >
      <span className="relative inline-flex items-baseline">
        {letters.map((char, idx) => {
          const tf = transforms[idx] ?? { scale: 1, liftY: 0, pushX: 0, intensity: 0 };
          return (
            <motion.span
              key={`${spec.id}-${idx}`}
              ref={(node) => {
                letterRefs.current[idx] = node;
              }}
              animate={{
                y: isActive ? (pointerX !== null ? tf.liftY : -2.5) : 0,
                x: isActive ? tf.pushX : 0,
                scale: isActive ? (pointerX !== null ? tf.scale : 1.06) : 1,
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 22, mass: 0.55 }}
              style={{ transformOrigin: 'bottom center' }}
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
          scaleX: isActive ? 1 : 0.94,
          opacity: isActive ? 1 : 0.62,
        }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={`absolute left-0 right-0 -bottom-0.5 h-[2.5px] origin-left rounded-full ${
          isActive
            ? 'bg-[var(--accent)]'
            : 'bg-zinc-900/55 dark:bg-white/50'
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
      className="inline-flex items-center gap-1.5 font-display font-semibold tracking-tight cel-btn-ink"
    >
      <motion.span
        animate={{ letterSpacing: hovered ? '0.015em' : '-0.02em' }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        {text}
      </motion.span>
    </span>
  );
}
