'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { computeWaveCardBounce } from '@/lib/portfolio-logic';

export interface WaveImpulseDetail {
  x: number;
  y: number;
  strength?: number;
}

export function dispatchWaveImpulse(detail: WaveImpulseDetail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<WaveImpulseDetail>('ark-wave-impulse', { detail }));
}

interface WaveReactiveProps {
  children: ReactNode;
  className?: string;
  animationsEnabled?: boolean;
  strengthMultiplier?: number;
}

/**
 * Listens for expanding background/theme waves ('ark-wave-impulse') and plays a GPU-composited
 * physical ripple bounce (rise up, settle cleanly back down) timed to the wavefront arrival.
 */
export default function WaveReactive({
  children,
  className = '',
  animationsEnabled = true,
  strengthMultiplier = 1,
}: WaveReactiveProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!animationsEnabled) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const onImpulse = (ev: Event) => {
      const el = ref.current;
      if (!el || typeof el.animate !== 'function') return;

      const detail = (ev as CustomEvent<WaveImpulseDetail>).detail;
      if (!detail) return;

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;

      const bounce = computeWaveCardBounce({
        cardCenterX: cx,
        cardCenterY: cy,
        waveOriginX: detail.x,
        waveOriginY: detail.y,
        strength: (detail.strength ?? 1) * strengthMultiplier,
      });

      el.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1)' },
          {
            transform: `translate3d(0, ${bounce.peakLiftY}px, 0) scale(${bounce.peakScale})`,
            offset: 0.36,
          },
          { transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        {
          duration: 540,
          delay: Math.min(900, bounce.delayMs),
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'none',
        },
      );
    };

    window.addEventListener('ark-wave-impulse', onImpulse);
    return () => window.removeEventListener('ark-wave-impulse', onImpulse);
  }, [animationsEnabled, strengthMultiplier]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
