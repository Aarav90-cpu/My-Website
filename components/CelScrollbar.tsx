'use client';

import { useEffect, useRef, useState } from 'react';
import WaveReactive from './WaveReactive';

interface CelScrollbarProps {
  animationsEnabled: boolean;
}

/**
 * Custom desktop-only (hidden < 1024px) cel-shaded + Ben-Day halftone scrollbar.
 * Uses direct DOM transform updates inside rAF + pointer capture + temporary scrollBehavior/userSelect locks
 * during drag for zero lag and zero accidental text selection.
 */
export default function CelScrollbar({ animationsEnabled }: CelScrollbarProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const dragGrabOffsetRatioRef = useRef(0.5);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const syncThumb = () => {
      rafId = 0;
      const doc = document.documentElement;
      const viewH = window.innerHeight || 1;
      const totalH = Math.max(viewH, doc.scrollHeight);
      const maxScroll = Math.max(0, totalH - viewH);
      const isScrollable = maxScroll > 16;

      setScrollable((prev) => (prev !== isScrollable ? isScrollable : prev));
      if (!isScrollable) return;

      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb) return;

      const trackH = track.clientHeight;
      if (trackH <= 0) return;

      const thumbRatio = Math.min(0.68, Math.max(0.18, viewH / totalH));
      const thumbH = Math.max(32, trackH * thumbRatio);
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      const topPx = progress * Math.max(0, trackH - thumbH);

      thumb.style.height = `${thumbH.toFixed(1)}px`;
      thumb.style.transform = `translate3d(0, ${topPx.toFixed(1)}px, 0)`;
    };

    const scheduleSync = () => {
      if (rafId !== 0) return;
      rafId = requestAnimationFrame(syncThumb);
    };

    syncThumb();
    const ro = new ResizeObserver(scheduleSync);
    ro.observe(document.body);
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [scrollable]);

  const scrollToPointerY = (clientY: number, grabOffsetRatio: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.height <= 0) return;

    const doc = document.documentElement;
    const viewH = window.innerHeight || 1;
    const totalH = Math.max(viewH, doc.scrollHeight);
    const maxScroll = Math.max(0, totalH - viewH);
    const thumbRatio = Math.min(0.68, Math.max(0.18, viewH / totalH));
    const thumbH = Math.max(32, rect.height * thumbRatio);
    const travelH = Math.max(1, rect.height - thumbH);

    const targetThumbTop = clientY - rect.top - thumbH * grabOffsetRatio;
    const ratio = Math.min(1, Math.max(0, targetThumbTop / travelH));
    window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' });
  };

  useEffect(() => {
    const endDrag = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      document.documentElement.style.scrollBehavior = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    return () => {
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      endDrag();
    };
  }, []);

  if (!scrollable) return null;

  return (
    <div
      data-testid="cel-scrollbar"
      aria-hidden="true"
      className="hidden lg:flex fixed right-3 top-24 bottom-10 z-30 w-5 flex-col items-center justify-center pointer-events-auto select-none"
    >
      <WaveReactive animationsEnabled={animationsEnabled} strengthMultiplier={0.75} className="h-full w-full">
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            draggingRef.current = true;
            document.documentElement.style.scrollBehavior = 'auto';
            document.body.style.userSelect = 'none';
            window.getSelection()?.removeAllRanges();

            const thumb = thumbRef.current;
            if (thumb) {
              const tRect = thumb.getBoundingClientRect();
              if (e.clientY >= tRect.top && e.clientY <= tRect.bottom && tRect.height > 0) {
                dragGrabOffsetRatioRef.current = (e.clientY - tRect.top) / tRect.height;
                return;
              }
            }
            dragGrabOffsetRatioRef.current = 0.5;
            scrollToPointerY(e.clientY, 0.5);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            e.preventDefault();
            scrollToPointerY(e.clientY, dragGrabOffsetRatioRef.current);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
            document.documentElement.style.scrollBehavior = '';
            document.body.style.userSelect = '';
          }}
          title="Drag or click to scroll"
          className="relative h-full w-4 mx-auto rounded-full border-2 border-zinc-950 dark:border-zinc-100/80 bg-white/95 dark:bg-[#101218]/95 shadow-[3px_3.5px_0_#09090B] dark:shadow-[3px_3.5px_0_#000000] cursor-grab active:cursor-grabbing overflow-hidden touch-none select-none"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(var(--accent-rgb), 0.25) 1px, transparent 1.2px)',
            backgroundSize: '6px 6px',
          }}
        >
          {/* Hand-inked universal-theme cel thumb positioned via zero-latency translate3d */}
          <div
            ref={thumbRef}
            style={{ height: '35%', transform: 'translate3d(0, 0px, 0)' }}
            className="absolute top-0 left-0.5 right-0.5 rounded-full bg-[var(--accent)] border border-zinc-950 dark:border-zinc-100 shadow-[0_2px_0_rgba(9,9,11,0.75)] will-change-transform pointer-events-none"
          >
            <div
              className="h-full w-full rounded-full opacity-45"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(255,255,255,0.65) 1px, transparent 1.1px)',
                backgroundSize: '4px 4px',
              }}
            />
          </div>
        </div>
      </WaveReactive>
    </div>
  );
}
