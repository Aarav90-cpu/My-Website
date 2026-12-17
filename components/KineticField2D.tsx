'use client';

import { useEffect, useRef } from 'react';
import {
  ACCENT_COLOR,
  type FieldMode,
  type ProjectCategory,
  type ThemeMode,
} from '@/lib/portfolio-data';
import {
  computeClickWaveInfluence,
  computeNodeFieldDisplacement,
  computeScrollLightState,
} from '@/lib/portfolio-logic';
import { dispatchWaveImpulse } from './WaveReactive';

interface KineticField2DProps {
  theme: ThemeMode;
  fieldMode: FieldMode;
  activeCategory: Exclude<ProjectCategory, 'all'> | null;
  pulseNonce: number;
  animationsEnabled?: boolean;
  accentHex?: string;
  accentRgb?: string;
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
  accentHex,
  accentRgb,
}: KineticField2DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resolvedAccentHex = accentHex || (theme === 'dark' ? ACCENT_COLOR.darkHex : ACCENT_COLOR.lightHex);
  const resolvedAccentRgb = accentRgb || (theme === 'dark' ? '77, 163, 255' : '0, 98, 209');
  const stateRef = useRef({
    theme,
    fieldMode,
    activeCategory,
    animationsEnabled,
    accentHex: resolvedAccentHex,
    accentRgb: resolvedAccentRgb,
  });
  const wavesRef = useRef<ClickWave[]>([]);
  const scrollRef = useRef({
    scrollY: 0,
    maxScroll: 1000,
    lastAppliedScroll: -1,
  });
  const wordBeaconRef = useRef({
    x: 0,
    y: 0,
    strength: 0,
    targetStrength: 0,
  });
  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    targetX: -9999,
    targetY: -9999,
    active: false,
  });

  useEffect(() => {
    stateRef.current = {
      theme,
      fieldMode,
      activeCategory,
      animationsEnabled,
      accentHex: resolvedAccentHex,
      accentRgb: resolvedAccentRgb,
    };
  }, [theme, fieldMode, activeCategory, animationsEnabled, resolvedAccentHex, resolvedAccentRgb]);

  useEffect(() => {
    if (pulseNonce > 0 && animationsEnabled) {
      const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const h = typeof window !== 'undefined' ? window.innerHeight : 900;
      const px = pointerRef.current.active ? pointerRef.current.x : w * 0.22;
      const py = pointerRef.current.active ? pointerRef.current.y : h * 0.25;
      wavesRef.current.push({ x: px, y: py, bornMs: performance.now() });
      if (wavesRef.current.length > 6) wavesRef.current.shift();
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

    const syncScrollMetrics = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scrollRef.current.scrollY = window.scrollY;
      scrollRef.current.maxScroll = maxScroll;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      syncScrollMetrics();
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
      if (wavesRef.current.length > 6) wavesRef.current.shift();
      dispatchWaveImpulse({ x: e.clientX, y: e.clientY, strength: 1 });
    };

    const onCanvasWave = (ev: Event) => {
      const detail = (ev as CustomEvent<{ x?: number; y?: number; strength?: number }>).detail;
      if (!detail || typeof detail.x !== 'number' || typeof detail.y !== 'number') return;
      if (!stateRef.current.animationsEnabled) return;
      wavesRef.current.push({ x: detail.x, y: detail.y, bornMs: performance.now() });
      if (wavesRef.current.length > 6) wavesRef.current.shift();
    };

    const onWordWave = (ev: Event) => {
      const detail = (
        ev as CustomEvent<{ x?: number; y?: number; active?: boolean; pulse?: boolean }>
      ).detail;
      if (!detail) return;
      if (detail.active && typeof detail.x === 'number' && typeof detail.y === 'number') {
        wordBeaconRef.current.x = detail.x;
        wordBeaconRef.current.y = detail.y;
        wordBeaconRef.current.targetStrength = 1;
        if (detail.pulse && stateRef.current.animationsEnabled) {
          wavesRef.current.push({ x: detail.x, y: detail.y, bornMs: performance.now() });
          if (wavesRef.current.length > 6) wavesRef.current.shift();
          dispatchWaveImpulse({ x: detail.x, y: detail.y, strength: 0.75 });
        }
      } else {
        wordBeaconRef.current.targetStrength = 0;
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', syncScrollMetrics, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('ark-word-wave', onWordWave);
    window.addEventListener('ark-wave-canvas', onCanvasWave);

    let rafId = 0;
    let idleTimerId: number | null = null;
    let disposed = false;
    let lastDrawMs = 0;
    const startMs = performance.now();

    const queueNextFrame = (hasActiveFx: boolean) => {
      if (disposed) return;
      if (hasActiveFx) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        idleTimerId = window.setTimeout(() => {
          idleTimerId = null;
          if (!disposed) {
            rafId = requestAnimationFrame(renderFrame);
          }
        }, 72);
      }
    };

    const renderFrame = (now: number) => {
      if (disposed) return;

      const {
        theme: curTheme,
        fieldMode: curMode,
        animationsEnabled: animOn,
      } = stateRef.current;
      const isStatic = prefersReducedMotion || !animOn;
      const hasActiveFx =
        !isStatic &&
        (pointerRef.current.active ||
          wavesRef.current.length > 0 ||
          wordBeaconRef.current.strength > 0.02 ||
          wordBeaconRef.current.targetStrength > 0.02);

      const minInterval = hasActiveFx ? 28 : 90;
      if (!isStatic && now - lastDrawMs < minInterval) {
        queueNextFrame(hasActiveFx);
        return;
      }
      lastDrawMs = now;

      const isDark = curTheme === 'dark';

      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.16;
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.16;
      wordBeaconRef.current.strength +=
        (wordBeaconRef.current.targetStrength - wordBeaconRef.current.strength) * 0.18;

      // Sync scroll-reactive corner lighting + UI halftone shift variables
      const scrollState = computeScrollLightState({
        scrollY: scrollRef.current.scrollY,
        maxScroll: scrollRef.current.maxScroll,
      });
      if (Math.abs(scrollState.progress - scrollRef.current.lastAppliedScroll) > 0.002) {
        scrollRef.current.lastAppliedScroll = scrollState.progress;
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--corner-light-x', `${(scrollState.keyXRatio * 100).toFixed(2)}%`);
        rootStyle.setProperty('--corner-light-y', `${(scrollState.keyYRatio * 100).toFixed(2)}%`);
        rootStyle.setProperty('--halftone-shift-x', `${scrollState.halftoneShiftX}px`);
        rootStyle.setProperty('--halftone-shift-y', `${scrollState.halftoneShiftY}px`);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Directional Top-Left Corner Studio Key Light (reacts dynamically to scroll)
      const keyX = width * scrollState.keyXRatio;
      const keyY = height * scrollState.keyYRatio;
      const maxDiag = Math.hypot(width, height) || 1;

      const keyGrad = ctx.createRadialGradient(
        keyX,
        keyY,
        18,
        keyX,
        keyY,
        maxDiag * 0.9,
      );
      const curRgb = stateRef.current.accentRgb;
      if (isDark) {
        keyGrad.addColorStop(0, `rgba(${curRgb}, 0.16)`);
        keyGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.06)');
        keyGrad.addColorStop(0.66, `rgba(${curRgb}, 0.025)`);
        keyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        keyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        keyGrad.addColorStop(0.32, `rgba(${curRgb}, 0.08)`);
        keyGrad.addColorStop(0.74, 'rgba(9, 9, 11, 0.025)');
        keyGrad.addColorStop(1, 'rgba(9, 9, 11, 0.06)');
      }
      ctx.fillStyle = keyGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft localized glow powering hovered headline word or active cursor
      const wb = wordBeaconRef.current;
      if (wb.strength > 0.02 && !isStatic) {
        const wordGrad = ctx.createRadialGradient(wb.x, wb.y, 0, wb.x, wb.y, 280);
        if (isDark) {
          wordGrad.addColorStop(0, `rgba(${curRgb}, ${0.18 * wb.strength})`);
          wordGrad.addColorStop(0.55, `rgba(${curRgb}, ${0.05 * wb.strength})`);
          wordGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          wordGrad.addColorStop(0, `rgba(${curRgb}, ${0.13 * wb.strength})`);
          wordGrad.addColorStop(0.55, `rgba(${curRgb}, ${0.03 * wb.strength})`);
          wordGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        ctx.fillStyle = wordGrad;
        ctx.fillRect(0, 0, width, height);
      }

      const ptr = pointerRef.current;
      if (ptr.active && !isStatic) {
        const spotGrad = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, 260);
        if (isDark) {
          spotGrad.addColorStop(0, `rgba(${curRgb}, 0.095)`);
          spotGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
          spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          spotGrad.addColorStop(0, `rgba(${curRgb}, 0.08)`);
          spotGrad.addColorStop(0.5, 'rgba(9, 9, 11, 0.02)');
          spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        ctx.fillStyle = spotGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Prune expired curved dotted click waves (zero stroked lines)
      const activeWaves: Array<{ x: number; y: number; ageSec: number }> = [];
      if (!isStatic) {
        const nextQueue: ClickWave[] = [];
        for (const wv of wavesRef.current) {
          const ageSec = (now - wv.bornMs) / 1000;
          if (ageSec >= 0 && ageSec < WAVE_DURATION_SEC) {
            nextQueue.push(wv);
            activeWaves.push({ x: wv.x, y: wv.y, ageSec });
          }
        }
        wavesRef.current = nextQueue;
      }

      // 2. Graded Comic Ben-Day Halftone Field: larger dots in shade, tapering down to zero resting dots in pure corner light
      const curAccentHex = stateRef.current.accentHex;
      const monoDot = isDark ? 'rgba(255, 255, 255, 0.24)' : 'rgba(9, 9, 11, 0.2)';
      const spacing = width < 640 ? 26 : 24;
      const rowStep = spacing * 0.866;
      const scrollParallaxY = (scrollRef.current.scrollY * 0.14) % (rowStep * 2);
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / rowStep) + 4;
      const timeSec = isStatic ? 0 : (now - startMs) / 1000;
      const maxWaveRadius = Math.max(540, maxDiag * 0.68);

      for (let r = -2; r < rows; r++) {
        const baseY = r * rowStep - scrollParallaxY;
        const stagger = (Math.abs(r) % 2) * (spacing * 0.5);
        for (let c = 0; c < cols; c++) {
          const baseX = c * spacing + stagger - spacing * 0.25;

          const distKey = Math.hypot(baseX - keyX, baseY - keyY) / maxDiag;
          // 1.0 right under corner studio light -> 0.0 in far shaded corners
          const lightTone = Math.max(0, Math.min(1, 1 - distKey * 1.15));
          const shade = 1 - lightTone;
          // Comic Ben-Day tone ramp: 0 in brightest lit corner (< 0.20), smooth progressive expansion across midtones to shadows
          const shadeRamp = shade <= 0.2 ? 0 : Math.pow((shade - 0.2) / 0.8, 1.18);

          const disp = computeNodeFieldDisplacement({
            nodeX: baseX,
            nodeY: baseY,
            pointerX: ptr.x,
            pointerY: ptr.y,
            pointerActive: ptr.active && !isStatic,
            timeSec,
            mode: curMode,
            radius: 215,
            maxPush: 11,
          });

          // Direct energy coupling when magnifying a headline word ("powered by the halftone wave")
          let wordDx = 0;
          let wordDy = 0;
          let wordIntensity = 0;
          if (wb.strength > 0.02 && !isStatic) {
            const vx = baseX - wb.x;
            const vy = baseY - wb.y;
            const dist = Math.hypot(vx, vy);
            if (dist < 260 && dist > 0.5) {
              const falloff = 1 - dist / 260;
              const ring = 0.55 + 0.45 * Math.sin(dist * 0.048 - timeSec * 5.2);
              wordIntensity = falloff * falloff * ring * wb.strength;
              wordDx = (vx / dist) * wordIntensity * 11;
              wordDy = (vy / dist) * wordIntensity * 11;
            }
          }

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
                bandWidth: 82,
              });
              waveDx += inf.dx;
              waveDy += inf.dy;
              waveIntensity = Math.min(1, waveIntensity + inf.intensity);
            }
          }

          const totalIntensity = Math.min(1, disp.intensity + waveIntensity + wordIntensity);
          // Skip completely inside pure lit corner unless woken by cursor or wave
          if (shadeRamp <= 0.015 && totalIntensity <= 0.06) {
            continue;
          }

          const x = baseX + disp.dx * 0.58 + waveDx + wordDx;
          const y = baseY + disp.dy * 0.58 + waveDy + wordDy;
          const radius = shadeRamp * 2.85 + totalIntensity * 1.9;
          if (radius <= 0.28) continue;

          if (totalIntensity > 0.08) {
            ctx.fillStyle = curAccentHex;
            ctx.globalAlpha = Math.min(0.92, 0.24 + totalIntensity * 0.68);
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = monoDot;
            ctx.globalAlpha = Math.min(0.88, shadeRamp * 0.88);
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;

      if (!isStatic) {
        const activeNow =
          pointerRef.current.active ||
          wavesRef.current.length > 0 ||
          wordBeaconRef.current.strength > 0.02 ||
          wordBeaconRef.current.targetStrength > 0.02;
        queueNextFrame(activeNow);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (idleTimerId !== null) clearTimeout(idleTimerId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', syncScrollMetrics);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('ark-word-wave', onWordWave);
      window.removeEventListener('ark-wave-canvas', onCanvasWave);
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
