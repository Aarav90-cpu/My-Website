'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Moon, Settings, Sun, ZapOff } from 'lucide-react';
import {
  DEVELOPER_PROFILE,
  type PortfolioView,
  type ThemeMode,
} from '@/lib/portfolio-data';
import { GlidingTabPill, SquashToggle } from './HighCraftUI';
import { KineticBrandMark } from './KineticText';

interface TopHeaderProps {
  activeView: PortfolioView;
  onNavigate: (view: PortfolioView) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  animationsEnabled: boolean;
  onToggleAnimations: () => void;
}

const NAV_ITEMS: { id: PortfolioView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Projects' },
  { id: 'about', label: 'About' },
];

export default function TopHeader({
  activeView,
  onNavigate,
  theme,
  onToggleTheme,
  animationsEnabled,
  onToggleAnimations,
}: TopHeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const brandClicksRef = useRef({ count: 0, lastMs: 0 });

  useEffect(() => {
    if (!settingsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [settingsOpen]);

  const handleBrandClick = () => {
    const now = performance.now();
    if (now - brandClicksRef.current.lastMs < 650) {
      brandClicksRef.current.count += 1;
    } else {
      brandClicksRef.current.count = 1;
    }
    brandClicksRef.current.lastMs = now;

    if (brandClicksRef.current.count >= 3) {
      brandClicksRef.current.count = 0;
      window.dispatchEvent(
        new CustomEvent('ark-easter-egg', { detail: { kind: 'synth' } }),
      );
    }
    onNavigate('home');
  };

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-b from-[var(--bg-canvas)]/72 via-[var(--bg-canvas)]/35 to-transparent pb-3 pt-1">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1 sm:gap-8 px-2 sm:px-6">
        {/* Zone 1: Floating brand pill hovering above the halftone canvas */}
        <button
          type="button"
          onClick={handleBrandClick}
          aria-label={DEVELOPER_PROFILE.name}
          className="rounded-full bg-white/90 dark:bg-[#101012]/90 px-2.5 min-[460px]:px-3.5 sm:px-4 py-1.5 text-[12px] sm:text-sm text-zinc-950 dark:text-white float-pill whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8370E] dark:focus-visible:ring-[#FF5A26]"
        >
          <span className="min-[460px]:hidden">
            <KineticBrandMark text="Aarav" />
          </span>
          <span className="hidden min-[460px]:inline">
            <KineticBrandMark text={DEVELOPER_PROFILE.name} />
          </span>
        </button>

        {/* Zone 2: #4 Floating Gliding Tab Pill Dock casting shadows over the halftone stage */}
        <nav
          aria-label="Primary navigation"
          className="flex min-w-0 items-center gap-0.5 sm:gap-1 rounded-full bg-white/90 dark:bg-[#101012]/92 p-0.5 sm:p-1 float-pill"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <GlidingTabPill
                key={item.id}
                active={isActive}
                layoutId="top-nav-pill"
                animationsEnabled={animationsEnabled}
                onClick={() => onNavigate(item.id)}
                ariaCurrent={isActive ? 'page' : undefined}
                pillClassName="bg-zinc-950/6 dark:bg-white/14 shadow-xs"
                className={`px-2 min-[400px]:px-2.5 sm:px-4 py-1 text-[11px] sm:text-xs font-medium ${
                  isActive
                    ? 'text-zinc-950 dark:text-white font-semibold'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#C8370E] dark:bg-[#FF5A26]"
                  />
                )}
                <span>{item.label}</span>
              </GlidingTabPill>
            );
          })}
        </nav>

        {/* Zone 3: Floating Theme Button + Origin-Aware Settings Popover */}
        <div ref={menuRef} className="relative flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 sm:h-9 sm:w-auto items-center justify-center gap-1.5 rounded-full bg-white/90 dark:bg-[#101012]/92 px-0 sm:px-3.5 text-xs font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white float-pill whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8370E] dark:focus-visible:ring-[#FF5A26]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === 'dark' ? (
                <motion.span
                  key="sun"
                  initial={animationsEnabled ? { opacity: 0, scale: 0.72, filter: 'blur(4px)' } : false}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={animationsEnabled ? { opacity: 0, scale: 0.72, filter: 'blur(4px)' } : { opacity: 0 }}
                  transition={{ duration: animationsEnabled ? 0.18 : 0, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Sun className="h-3.5 w-3.5 text-[#FF5A26]" aria-hidden="true" />
                  <span className="hidden sm:inline">Light</span>
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={animationsEnabled ? { opacity: 0, scale: 0.72, filter: 'blur(4px)' } : false}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={animationsEnabled ? { opacity: 0, scale: 0.72, filter: 'blur(4px)' } : { opacity: 0 }}
                  transition={{ duration: animationsEnabled ? 0.18 : 0, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Moon className="h-3.5 w-3.5 text-zinc-800" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <button
            type="button"
            data-testid="settings-toggle"
            onClick={() => setSettingsOpen((o) => !o)}
            aria-label="Open settings"
            aria-expanded={settingsOpen}
            className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full float-pill cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8370E] dark:focus-visible:ring-[#FF5A26] ${
              settingsOpen
                ? 'bg-[#C8370E]/15 text-[#C8370E] dark:bg-[#FF5A26]/20 dark:text-[#FF5A26]'
                : 'bg-white/90 dark:bg-[#101012]/92 text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white'
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* #7 Origin-Aware Menu expanding from the top-right settings button */}
          <AnimatePresence>
            {settingsOpen && (
              <motion.div
                role="dialog"
                aria-label="Portfolio Settings"
                data-testid="settings-popover"
                style={{ transformOrigin: 'top right' }}
                initial={
                  animationsEnabled
                    ? { opacity: 0, scale: 0.82, y: -6, filter: 'blur(8px)' }
                    : false
                }
                animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                exit={
                  animationsEnabled
                    ? { opacity: 0, scale: 0.84, y: -4, filter: 'blur(6px)' }
                    : { opacity: 0 }
                }
                transition={
                  animationsEnabled
                    ? { type: 'spring', stiffness: 460, damping: 30, mass: 0.75 }
                    : { duration: 0 }
                }
                className="absolute right-0 top-12 z-50 w-64 rounded-2xl bg-white/96 dark:bg-[#101012]/96 p-3 float-surface flex flex-col gap-1.5"
              >
                <div className="px-2 py-1 text-[11px] font-semibold tracking-wider text-zinc-400 dark:text-zinc-500">
                  Preferences
                </div>

                <SquashToggle
                  checked={!animationsEnabled}
                  onToggle={onToggleAnimations}
                  animationsEnabled={animationsEnabled}
                  testId="toggle-disable-animations"
                  label={
                    <>
                      <ZapOff
                        className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400"
                        aria-hidden="true"
                      />
                      <span>Disable Animations</span>
                    </>
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
