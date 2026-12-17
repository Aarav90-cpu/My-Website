'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';

interface MagneticBaseProps {
  children: ReactNode;
  className?: string;
  animationsEnabled?: boolean;
  strength?: number;
  ariaLabel?: string;
}

interface MagneticButtonElementProps extends MagneticBaseProps {
  href?: undefined;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
}

interface MagneticLinkElementProps extends MagneticBaseProps {
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
}

export type MagneticButtonProps =
  | MagneticButtonElementProps
  | MagneticLinkElementProps;

/**
 * #3 Magnetic Button: outer button pulls toward pointer while inner label shifts slightly
 * further for tactile layered parallax floating over the halftone floor.
 */
export function MagneticButton(props: MagneticButtonProps) {
  const {
    children,
    className = '',
    animationsEnabled = true,
    strength = 5,
    ariaLabel,
  } = props;

  const ref = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!animationsEnabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setOffset({
      x: Math.max(-1, Math.min(1, nx)) * strength,
      y: Math.max(-1, Math.min(1, ny)) * strength,
    });
  };

  const resetOffset = () => {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  const spring = animationsEnabled
    ? { type: 'spring' as const, stiffness: 360, damping: 24, mass: 0.7 }
    : { duration: 0 };

  const content = (
    <motion.span
      animate={{ x: offset.x * 0.5, y: offset.y * 0.5 }}
      transition={spring}
      className="inline-flex items-center justify-center gap-2 whitespace-nowrap"
    >
      {children}
    </motion.span>
  );

  if (typeof props.href === 'string') {
    return (
      <motion.a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={props.href}
        target={props.target}
        rel={props.rel}
        aria-label={ariaLabel}
        onClick={props.onClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetOffset}
        animate={{ x: offset.x, y: offset.y }}
        whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
        transition={spring}
        className={className}
      >
        {content}
      </motion.a>
    );
  }

  const buttonType = (props as MagneticButtonElementProps).type ?? 'button';

  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={buttonType}
      aria-label={ariaLabel}
      onClick={props.onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetOffset}
      animate={{ x: offset.x, y: offset.y }}
      whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
      transition={spring}
      className={className}
    >
      {content}
    </motion.button>
  );
}

interface GlidingTabPillProps {
  active: boolean;
  layoutId: string;
  animationsEnabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  pillClassName?: string;
  role?: 'tab';
  ariaSelected?: boolean;
  ariaCurrent?: 'page' | undefined;
}

/**
 * #4 Tab Pill Glide: continuous shared-layout spring pill that slides across tabs
 * instead of abruptly swapping button backgrounds.
 */
export function GlidingTabPill({
  active,
  layoutId,
  animationsEnabled = true,
  onClick,
  children,
  className = '',
  pillClassName = 'bg-white dark:bg-white/14 float-pill',
  role,
  ariaSelected,
  ariaCurrent,
}: GlidingTabPillProps) {
  return (
    <button
      type="button"
      role={role}
      aria-selected={ariaSelected}
      aria-current={ariaCurrent}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center gap-1.5 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0062D1] dark:focus-visible:ring-[#4DA3FF] ${className}`}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          aria-hidden="true"
          transition={
            animationsEnabled
              ? { type: 'spring', stiffness: 460, damping: 32, mass: 0.85 }
              : { duration: 0 }
          }
          className={`absolute inset-0 rounded-full ${pillClassName}`}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  );
}

interface SquashToggleProps {
  checked: boolean;
  onToggle: () => void;
  animationsEnabled?: boolean;
  label: ReactNode;
  testId?: string;
}

/**
 * #1 Toggle Squash: switch knob stretches horizontally while sliding across the track
 * before landing crisply round.
 */
export function SquashToggle({
  checked,
  onToggle,
  animationsEnabled = true,
  label,
  testId,
}: SquashToggleProps) {
  const [squashing, setSquashing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (animationsEnabled) {
      setSquashing(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setSquashing(false), 160);
    }
    onToggle();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-testid={testId}
      onClick={handleClick}
      className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900 cursor-pointer transition-colors"
    >
      <span className="inline-flex items-center gap-2">{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
          checked
            ? 'bg-[#0062D1] dark:bg-[#4DA3FF]'
            : 'bg-zinc-300 dark:bg-zinc-700'
        }`}
      >
        <motion.span
          animate={{
            x: checked ? 16 : 0,
            scaleX: squashing ? 1.42 : 1,
            scaleY: squashing ? 0.84 : 1,
          }}
          transition={
            animationsEnabled
              ? { type: 'spring', stiffness: 520, damping: 28, mass: 0.7 }
              : { duration: 0 }
          }
          className="h-4 w-4 rounded-full bg-white shadow-sm will-change-transform origin-center"
        />
      </span>
    </button>
  );
}
