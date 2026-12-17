'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { motion } from 'motion/react';

interface ReactiveGroupContextValue {
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
  columns: number;
  animationsEnabled: boolean;
}

const ReactiveGroupContext = createContext<ReactiveGroupContextValue>({
  hoveredIndex: null,
  setHoveredIndex: () => {},
  columns: 3,
  animationsEnabled: true,
});

interface ReactiveCardGroupProps {
  children: ReactNode;
  className?: string;
  colsSm?: number;
  colsMd?: number;
  colsLg?: number;
  animationsEnabled?: boolean;
}

export function ReactiveCardGroup({
  children,
  className = '',
  colsSm = 1,
  colsMd = 2,
  colsLg = 3,
  animationsEnabled = true,
}: ReactiveCardGroupProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [columns, setColumns] = useState(colsLg);

  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      if (w >= 1024) setColumns(colsLg);
      else if (w >= 768) setColumns(colsMd);
      else setColumns(colsSm);
    };
    updateCols();
    window.addEventListener('resize', updateCols, { passive: true });
    return () => window.removeEventListener('resize', updateCols);
  }, [colsSm, colsMd, colsLg]);

  const value = useMemo(
    () => ({ hoveredIndex, setHoveredIndex, columns, animationsEnabled }),
    [hoveredIndex, columns, animationsEnabled],
  );

  return (
    <ReactiveGroupContext.Provider value={value}>
      <div
        className={className}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {children}
      </div>
    </ReactiveGroupContext.Provider>
  );
}

interface ReactiveCardProps {
  index: number;
  children: ReactNode;
  className?: string;
  surfaceClassName?: string;
  revealDelay?: number;
}

export function ReactiveCard({
  index,
  children,
  className = '',
  surfaceClassName = '',
  revealDelay = 0,
}: ReactiveCardProps) {
  const { hoveredIndex, setHoveredIndex, columns, animationsEnabled } =
    useContext(ReactiveGroupContext);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  // Compute grid-coordinate sympathetic hover physics
  let targetY = 0;
  let targetX = 0;
  let targetScale = 1;
  let isHovered = false;
  let isNeighbor = false;

  if (animationsEnabled && hoveredIndex !== null) {
    if (hoveredIndex === index) {
      isHovered = true;
      targetY = -8;
      targetScale = 1.016;
    } else {
      const cols = Math.max(1, columns);
      const r1 = Math.floor(hoveredIndex / cols);
      const c1 = hoveredIndex % cols;
      const r2 = Math.floor(index / cols);
      const c2 = index % cols;
      const dx = c1 - c2;
      const dy = r1 - r2;
      const dist = Math.hypot(dx, dy);

      if (dist <= 1.08) {
        isNeighbor = true;
        targetY = -3.8;
        targetScale = 1.007;
        targetX = Math.sign(dx) * 2.5;
      } else if (dist <= 1.65) {
        isNeighbor = true;
        targetY = -1.6;
        targetScale = 1.003;
        targetX = Math.sign(dx) * 1.2;
      }
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!animationsEnabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      data-reactive-card={index}
      data-hovered={isHovered ? 'true' : 'false'}
      data-neighbor={isNeighbor ? 'true' : 'false'}
      onMouseEnter={() => setHoveredIndex(index)}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      onMouseMove={handleMouseMove}
      onFocusCapture={() => setHoveredIndex(index)}
      onBlurCapture={() => setHoveredIndex(null)}
      className={`relative ${className}`}
    >
      {/* Stationary outer hit wrapper prevents hover flicker while inner surface lifts & pulls neighbors */}
      <motion.div
        initial={animationsEnabled ? { opacity: 0, y: 12, filter: 'blur(8px)' } : false}
        animate={{
          opacity: 1,
          x: targetX,
          y: targetY,
          scale: targetScale,
          filter: 'blur(0px)',
        }}
        transition={{
          opacity: { duration: animationsEnabled ? 0.28 : 0, delay: animationsEnabled ? revealDelay : 0, ease: [0.16, 1, 0.3, 1] },
          filter: { duration: animationsEnabled ? 0.28 : 0, delay: animationsEnabled ? revealDelay : 0, ease: [0.16, 1, 0.3, 1] },
          x: { type: 'spring', stiffness: 320, damping: 26 },
          y: { type: 'spring', stiffness: 360, damping: 26 },
          scale: { type: 'spring', stiffness: 360, damping: 26 },
        }}
        className={`relative h-full will-change-transform rounded-2xl transition-shadow duration-300 ${
          isHovered
            ? 'shadow-[-12px_28px_56px_-12px_rgba(0,0,0,0.28),-3px_10px_20px_-4px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[-14px_30px_64px_-12px_rgba(0,0,0,0.95),-4px_12px_24px_-4px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,90,38,0.34),inset_0_1px_0_rgba(255,255,255,0.14)]'
            : isNeighbor
              ? 'shadow-[-9px_22px_44px_-12px_rgba(0,0,0,0.2),-2px_7px_16px_-4px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[-11px_24px_50px_-12px_rgba(0,0,0,0.88),0_0_0_1px_rgba(255,255,255,0.13),inset_0_1px_0_rgba(255,255,255,0.1)]'
              : 'float-surface'
        } ${surfaceClassName}`}
      >
        {/* Subtle cursor-tracked alphaBlur sheen */}
        {animationsEnabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
            style={{
              opacity: isHovered && spot.active ? 1 : isNeighbor ? 0.32 : 0,
              background: isHovered
                ? `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(255, 90, 38, 0.11), transparent 72%)`
                : 'radial-gradient(220px circle at 50% 0%, rgba(255, 255, 255, 0.05), transparent 70%)',
            }}
          />
        )}
        {children}
      </motion.div>
    </div>
  );
}
