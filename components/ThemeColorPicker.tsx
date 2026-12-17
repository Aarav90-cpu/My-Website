'use client';

import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { hexToHsv, hsvToHex, normalizeHexColor } from '@/lib/portfolio-logic';

interface ThemeColorPickerProps {
  value: string;
  defaultColor?: string;
  onChange: (nextHex: string) => void;
}

const DEFAULT_THEME_HEX = '#0062D1';

export default function ThemeColorPicker({
  value,
  defaultColor = DEFAULT_THEME_HEX,
  onChange,
}: ThemeColorPickerProps) {
  const svPadRef = useRef<HTMLDivElement | null>(null);
  const hueBarRef = useRef<HTMLDivElement | null>(null);

  const normalizedProp = normalizeHexColor(value, defaultColor);
  const [hsvState, setHsvState] = useState<{
    syncedHex: string;
    h: number;
    s: number;
    v: number;
  }>(() => ({
    syncedHex: normalizedProp,
    ...hexToHsv(normalizedProp),
  }));
  const [hexEditing, setHexEditing] = useState<string | null>(null);

  // Sync smoothly if external prop changed cleanly without setState-in-effect
  const hsv =
    hsvState.syncedHex === normalizedProp
      ? { h: hsvState.h, s: hsvState.s, v: hsvState.v }
      : hexToHsv(normalizedProp);

  const applyHsv = (nextH: number, nextS: number, nextV: number) => {
    const clamped = {
      h: Math.max(0, Math.min(360, nextH)),
      s: Math.max(0, Math.min(100, nextS)),
      v: Math.max(0, Math.min(100, nextV)),
    };
    const nextHex = hsvToHex(clamped.h, clamped.s, clamped.v);
    setHsvState({ syncedHex: nextHex, ...clamped });
    setHexEditing(null);
    onChange(nextHex);
  };

  const updateSvFromPointer = (clientX: number, clientY: number) => {
    const el = svPadRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const s = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const v = Math.max(0, Math.min(100, (1 - (clientY - rect.top) / rect.height) * 100));
    applyHsv(hsv.h, s, v);
  };

  const updateHueFromPointer = (clientX: number) => {
    const el = hueBarRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const h = Math.max(0, Math.min(359, ((clientX - rect.left) / rect.width) * 360));
    applyHsv(h, hsv.s, hsv.v);
  };

  const pureHueHex = hsvToHex(hsv.h, 100, 100);
  const currentHex = hsvToHex(hsv.h, hsv.s, hsv.v);
  const displayedHex = hexEditing ?? currentHex;

  return (
    <div
      data-testid="theme-color-picker"
      className="flex flex-col gap-2.5 pt-1 select-none"
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400">
          Universal Theme Color
        </span>
        <button
          type="button"
          data-testid="reset-theme-color"
          onClick={() => {
            const norm = normalizeHexColor(defaultColor, DEFAULT_THEME_HEX);
            setHsvState({ syncedHex: norm, ...hexToHsv(norm) });
            setHexEditing(null);
            onChange(norm);
          }}
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-zinc-600 hover:text-[var(--accent)] dark:text-zinc-400 dark:hover:text-[var(--accent)] cursor-pointer transition-colors"
          title="Reset to Electric Cobalt"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* 2D Saturation / Value Gradient Pad */}
      <div
        ref={svPadRef}
        role="slider"
        tabIndex={0}
        aria-label="Color saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.s)}
        aria-valuetext={currentHex}
        data-testid="picker-sv-pad"
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          updateSvFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 1 && e.pointerType === 'mouse') return;
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          updateSvFromPointer(e.clientX, e.clientY);
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 4;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            applyHsv(hsv.h, hsv.s + step, hsv.v);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            applyHsv(hsv.h, hsv.s - step, hsv.v);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            applyHsv(hsv.h, hsv.s, hsv.v + step);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            applyHsv(hsv.h, hsv.s, hsv.v - step);
          }
        }}
        className="relative h-32 w-full rounded-xl border-2 border-zinc-950 dark:border-zinc-100/80 shadow-[2.5px_3px_0_#09090B] dark:shadow-[2.5px_3px_0_#000000] cursor-crosshair overflow-hidden touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        style={{
          backgroundColor: pureHueHex,
          backgroundImage:
            'linear-gradient(to top, #000000, transparent), linear-gradient(to right, #ffffff, transparent)',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            left: `${hsv.s}%`,
            top: `${100 - hsv.v}%`,
            backgroundColor: currentHex,
          }}
          className="pointer-events-none absolute -ml-2 -mt-2 h-4 w-4 rounded-full border-2 border-white shadow-[0_0_0_1.5px_#09090B]"
        />
      </div>

      {/* Continuous Hue Spectrum Slider */}
      <div
        ref={hueBarRef}
        role="slider"
        tabIndex={0}
        aria-label="Color hue"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv.h)}
        data-testid="picker-hue-bar"
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          updateHueFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 1 && e.pointerType === 'mouse') return;
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          updateHueFromPointer(e.clientX);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            applyHsv((hsv.h + 10) % 360, hsv.s, hsv.v);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            applyHsv((hsv.h + 350) % 360, hsv.s, hsv.v);
          }
        }}
        className="relative h-4 w-full rounded-full border-2 border-zinc-950 dark:border-zinc-100/80 shadow-[2px_2.5px_0_#09090B] dark:shadow-[2px_2.5px_0_#000000] cursor-ew-resize touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            left: `${(hsv.h / 360) * 100}%`,
            backgroundColor: pureHueHex,
          }}
          className="pointer-events-none absolute top-1/2 -ml-2 -mt-2 h-4 w-4 rounded-full border-2 border-white shadow-[0_0_0_1.5px_#09090B]"
        />
      </div>

      {/* Live Preview Swatch + Editable Hex Input */}
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-7 w-7 shrink-0 rounded-lg border-2 border-zinc-950 dark:border-zinc-100/80 shadow-[2px_2px_0_#09090B] dark:shadow-[2px_2px_0_#000000]"
          style={{
            backgroundColor: currentHex,
            backgroundImage:
              'radial-gradient(circle, rgba(255,255,255,0.28) 1px, transparent 1.2px)',
            backgroundSize: '5px 5px',
          }}
        />
        <label htmlFor="theme-hex-input" className="sr-only">
          Universal theme hex code
        </label>
        <input
          id="theme-hex-input"
          data-testid="picker-hex-input"
          type="text"
          value={displayedHex}
          onChange={(e) => {
            const raw = e.target.value;
            setHexEditing(raw);
            if (/^#?[0-9a-fA-F]{6}$/.test(raw.trim())) {
              const norm = normalizeHexColor(raw, currentHex);
              setHsvState({ syncedHex: norm, ...hexToHsv(norm) });
              onChange(norm);
            }
          }}
          onBlur={() => {
            const norm = normalizeHexColor(displayedHex, currentHex);
            setHsvState({ syncedHex: norm, ...hexToHsv(norm) });
            setHexEditing(null);
            onChange(norm);
          }}
          maxLength={7}
          className="w-full rounded-lg border-2 border-zinc-950/75 dark:border-zinc-100/50 bg-zinc-100/80 dark:bg-white/[0.06] px-2.5 py-1 font-mono text-xs font-semibold text-zinc-950 dark:text-white focus:outline-none focus:border-[var(--accent)]"
        />
      </div>
    </div>
  );
}
