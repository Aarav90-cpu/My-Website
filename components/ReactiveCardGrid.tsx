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
import WaveReactive from './WaveReactive';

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

  // Calm, continuous spatial response so cards never abruptly "wake up" or snap on hover
  let targetY = 0;
  let targetX = 0;
  let targetScale = 1;
  let isHovered = false;
  let isNeighbor = false;

  if (animationsEnabled && hoveredIndex !== null) {
    if (hoveredIndex === index) {
      isHovered = true;
      targetY = -4;
      targetScale = 1.006;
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
        targetY = -2;
        targetScale = 1.002;
        targetX = Math.sign(dx) * 1.5;
      } else if (dist <= 1.65) {
        isNeighbor = true;
        targetY = -1;
        targetX = Math.sign(dx) * 0.8;
      }
    }
  }

  return (
    <div
      ref={cardRef}
      data-reactive-card={index}
      data-hovered={isHovered ? 'true' : 'false'}
      data-neighbor={isNeighbor ? 'true' : 'false'}
      onMouseEnter={() => setHoveredIndex(index)}
      onFocusCapture={() => setHoveredIndex(index)}
      onBlurCapture={() => setHoveredIndex(null)}
      className={`relative ${className}`}
    >
      <WaveReactive animationsEnabled={animationsEnabled} className="h-full">
        {/* Stationary outer hit wrapper + silky eased cel-shaded comic card integrated with dot stage */}
        <motion.div
          initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
          animate={{
            opacity: 1,
            x: targetX,
            y: targetY,
            scale: targetScale,
          }}
          transition={{
            opacity: { duration: animationsEnabled ? 0.26 : 0, delay: animationsEnabled ? revealDelay : 0, ease: [0.22, 1, 0.36, 1] },
            x: { type: 'spring', stiffness: 210, damping: 28 },
            y: { type: 'spring', stiffness: 220, damping: 28 },
            scale: { type: 'spring', stiffness: 220, damping: 28 },
          }}
          className={`relative h-full will-change-transform float-surface ${
            isHovered
              ? 'border-[#0062D1] dark:border-[#4DA3FF] shadow-[7px_8px_0_#09090B] dark:shadow-[7px_8px_0_#000000,9px_10px_0_rgba(77,163,255,0.28)]'
              : ''
          } ${surfaceClassName}`}
        >
          {children}
        </motion.div>
      </WaveReactive>
    </div>
  );
}
