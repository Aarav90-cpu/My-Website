'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export type EasterEggKind = 'qemu' | 'synth';

interface EasterEggLayerProps {
  animationsEnabled: boolean;
  onSignalWave: () => void;
}

const SECRET_MESSAGES: Record<EasterEggKind, { tag: string; detail: string }> = {
  qemu: {
    tag: 'sash · qemu-x86_64',
    detail: 'earlycon ready — Swift/Linux kernel pulse active',
  },
  synth: {
    tag: '@HandleITP · Synth-Wave',
    detail: 'Harmonic resonance unlocked across ambient field',
  },
};

export default function EasterEggLayer({
  animationsEnabled,
  onSignalWave,
}: EasterEggLayerProps) {
  const [activeEgg, setActiveEgg] = useState<EasterEggKind | null>(null);
  const bufferRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reveal = useCallback(
    (kind: EasterEggKind) => {
      setActiveEgg(kind);
      onSignalWave();
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setActiveEgg(null), 3600);
    },
    [onSignalWave],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.length !== 1) return;

      const next = (bufferRef.current + e.key.toLowerCase()).slice(-10);
      bufferRef.current = next;

      if (next.endsWith('ark') || next.endsWith('sash')) {
        bufferRef.current = '';
        reveal('qemu');
      } else if (next.endsWith('synth') || next.endsWith('itp')) {
        bufferRef.current = '';
        reveal('synth');
      }
    };

    const onCustomTrigger = (ev: Event) => {
      const detail = (ev as CustomEvent<{ kind?: EasterEggKind }>).detail;
      reveal(detail?.kind ?? 'synth');
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('ark-easter-egg', onCustomTrigger);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('ark-easter-egg', onCustomTrigger);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [reveal]);

  const info = activeEgg ? SECRET_MESSAGES[activeEgg] : null;

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 w-full max-w-[calc(100vw-2rem)] sm:w-auto -translate-x-1/2 flex justify-center">
      <AnimatePresence>
        {activeEgg && info && (
          <motion.div
            key={activeEgg}
            role="status"
            data-testid="easter-egg-toast"
            initial={animationsEnabled ? { opacity: 0, y: 12, scale: 0.94, filter: 'blur(10px)' } : false}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={animationsEnabled ? { opacity: 0, y: 8, scale: 0.96, filter: 'blur(8px)' } : { opacity: 0 }}
            transition={{ duration: animationsEnabled ? 0.3 : 0, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl sm:rounded-full bg-white/95 dark:bg-[#101012]/95 px-4 py-2 text-center shadow-[0_16px_40px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_18px_46px_-10px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,90,38,0.28)]"
          >
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#C8370E] dark:bg-[#FF5A26]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold text-[#C8370E] dark:text-[#FF5A26]">
                {info.tag}
              </span>
            </span>
            <span className="text-xs text-zinc-700 dark:text-zinc-300">
              {info.detail}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
