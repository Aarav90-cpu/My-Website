'use client';

import { useEffect, useRef } from 'react';
import {
  type FieldMode,
  type ProjectCategory,
  type ThemeMode,
} from '@/lib/portfolio-data';
import {
  computeClickWaveInfluence,
  computeNodeFieldDisplacement,
} from '@/lib/portfolio-logic';

interface KineticField2DProps {
  theme: ThemeMode;
  fieldMode: FieldMode;
  activeCategory: Exclude<ProjectCategory, 'all'> | null;
  pulseNonce: number;
  animationsEnabled?: boolean;
}

interface ClickWave {
  x: number;
  y: number;
  bornMs: number;
}

const WAVE_DURATION_SEC = 2.6;

export default function KineticField2D({
  theme,
  fieldMode,
  activeCategory,
  pulseNonce,
  animationsEnabled = true,
}: KineticField2DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ theme, fieldMode, activeCategory, animationsEnabled });
  const wavesRef = useRef<ClickWave[]>([]);
  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    targetX: -9999,
    targetY: -9999,
    active: false,
  });

  useEffect(() => {
    stateRef.current = { theme, fieldMode, activeCategory, animationsEnabled };
  }, [theme, fieldMode, activeCategory, animationsEnabled]);

  useEffect(() => {
    if (pulseNonce > 0 && animationsEnabled) {
      const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const h = typeof window !== 'undefined' ? window.innerHeight : 900;
      const px = pointerRef.current.active ? pointerRef.current.x : w * 0.65;
      const py = pointerRef.current.active ? pointerRef.current.y : h * 0.32;
      wavesRef.current.push({ x: px, y: py, bornMs: performance.now() });
      if (wavesRef.current.length > 5) wavesRef.current.shift();
    }
  }, [pulseNonce, animationsEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.targetX = e.clientX;
      pointerRef.current.targetY = e.clientY;
      if (!pointerRef.current.active) {
        pointerRef.current.x = e.clientX;
        pointerRef.current.y = e.clientY;
        pointerRef.current.active = true;
      }
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.animationsEnabled) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[role="dialog"]')) return;
      wavesRef.current.push({ x: e.clientX, y: e.clientY, bornMs: performance.now() });
      if (wavesRef.current.length > 5) wavesRef.current.shift();
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let rafId = 0;
    let disposed = false;
    let lastDrawMs = 0;
    const startMs = performance.now();

    const renderFrame = (now: number) => {
      if (disposed) return;

      const {
        theme: curTheme,
        fieldMode: curMode,
        animationsEnabled: animOn,
      } = stateRef.current;
      const isStatic = prefersReducedMotion || !animOn;

      if (!isStatic && now - lastDrawMs < 38) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      lastDrawMs = now;

      const isDark = curTheme === 'dark';

      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.16;
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.16;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Directional studio lighting cone matching DeskCoder3D key light (top-right -> bottom-left)
      const keyX = width * 0.74;
      const keyY = height * 0.16;
      const keyGrad = ctx.createRadialGradient(
        keyX,
        keyY,
        24,
        keyX,
        keyY,
        Math.max(width, height) * 0.92,
      );
      if (isDark) {
        keyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.085)');
        keyGrad.addColorStop(0.38, 'rgba(255, 90, 38, 0.035)');
        keyGrad.addColorStop(0.72, 'rgba(24, 24, 28, 0.02)');
        keyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        keyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        keyGrad.addColorStop(0.45, 'rgba(200, 55, 14, 0.03)');
        keyGrad.addColorStop(1, 'rgba(9, 9, 11, 0.045)');
      }
      ctx.fillStyle = keyGrad;
      ctx.fillRect(0, 0, width, height);

      const ptr = pointerRef.current;
      if (ptr.active && !isStatic) {
        const spotGrad = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, 290);
        if (isDark) {
          spotGrad.addColorStop(0, 'rgba(255, 90, 38, 0.08)');
          spotGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.045)');
          spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          spotGrad.addColorStop(0, 'rgba(200, 55, 14, 0.065)');
          spotGrad.addColorStop(0.5, 'rgba(9, 9, 11, 0.025)');
          spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        ctx.fillStyle = spotGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Prune expired click waves and precompute ages (dotted curved waves, zero stroke lines)
      const activeWaves: Array<{ x: number; y: number; ageSec: number; raw: ClickWave }> = [];
      if (!isStatic) {
        const nextQueue: ClickWave[] = [];
        for (const wv of wavesRef.current) {
          const ageSec = (now - wv.bornMs) / 1000;
          if (ageSec >= 0 && ageSec < WAVE_DURATION_SEC) {
            nextQueue.push(wv);
            activeWaves.push({ x: wv.x, y: wv.y, ageSec, raw: wv });
          }
        }
        wavesRef.current = nextQueue;
      }

      // 2. Continuous site-wide staggered halftone screen responding to cursor + curved orange waves
      const accentHex = isDark ? '#FF5A26' : '#C8370E';
      const monoDot = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(9, 9, 11, 0.14)';
      const spacing = width < 640 ? 28 : 24;
      const rowStep = spacing * 0.866;
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / rowStep) + 2;
      const timeSec = isStatic ? 0 : (now - startMs) / 1000;
      const maxDiag = Math.hypot(width, height) || 1;
      const maxWaveRadius = Math.max(520, maxDiag * 0.65);

      for (let r = 0; r < rows; r++) {
        const baseY = r * rowStep;
        const stagger = (r % 2) * (spacing * 0.5);
        for (let c = 0; c < cols; c++) {
          const baseX = c * spacing + stagger - spacing * 0.25;

          const distKey = Math.hypot(baseX - keyX, baseY - keyY) / maxDiag;
          const lightTone = Math.max(0.15, 1 - distKey * 0.92);

          const disp = computeNodeFieldDisplacement({
            nodeX: baseX,
            nodeY: baseY,
            pointerX: ptr.x,
            pointerY: ptr.y,
            pointerActive: ptr.active && !isStatic,
            timeSec,
            mode: curMode,
            radius: 210,
            maxPush: 11,
          });

          let waveDx = 0;
          let waveDy = 0;
          let waveIntensity = 0;

          if (activeWaves.length > 0) {
            for (let wi = 0; wi < activeWaves.length; wi++) {
              const aw = activeWaves[wi];
              const inf = computeClickWaveInfluence({
                nodeX: baseX,
                nodeY: baseY,
                originX: aw.x,
                originY: aw.y,
                ageSec: aw.ageSec,
                durationSec: WAVE_DURATION_SEC,
                maxRadius: maxWaveRadius,
                bandWidth: 78,
              });
              waveDx += inf.dx;
              waveDy += inf.dy;
              waveIntensity = Math.min(1, waveIntensity + inf.intensity);
            }
          }

          const totalIntensity = Math.min(1, disp.intensity + waveIntensity);
          const x = baseX + disp.dx * 0.55 + waveDx;
          const y = baseY + disp.dy * 0.55 + waveDy;
          const radius = 0.62 + lightTone * 0.88 + totalIntensity * 1.4;

          if (totalIntensity > 0.1) {
            ctx.fillStyle = accentHex;
            ctx.globalAlpha = Math.min(0.84, 0.18 + totalIntensity * 0.66);
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = monoDot;
            ctx.globalAlpha = 0.35 + lightTone * 0.58;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      if (!isStatic) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [animationsEnabled, theme, fieldMode, activeCategory]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="kinetic-field-2d"
      data-field-state={`${fieldMode}:${theme}:${activeCategory ?? 'neutral'}`}
      className="alpha-blur-field pointer-events-none fixed inset-0 z-0"
    />
  );
}
