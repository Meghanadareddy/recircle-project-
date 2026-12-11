import React, { memo } from 'react';
import { motion } from 'framer-motion';

export interface BackgroundProps {
  className?: string;
  animated?: boolean;
  opacity?: number;
  size?: number;
  blur?: boolean;
  children?: React.ReactNode;
}

export const HexagonPatternComponent: React.FC<BackgroundProps> = ({
  className = '',
  animated = true,
  opacity = 0.05,
  size = 56,
  blur = false,
  children,
}) => {
  // SVG Hexagon geometry coordinates
  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <motion.div
        animate={animated ? { y: [0, -6, 0] } : undefined}
        transition={
          animated
            ? {
                duration: 20,
                ease: 'easeInOut',
                repeat: Infinity,
              }
            : undefined
        }
        className={`absolute -inset-10 pointer-events-none ${blur ? 'blur-xs' : ''}`}
        style={{ opacity }}
      >
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hexagon-pattern" width={size * 1.732} height={size * 3} patternUnits="userSpaceOnUse">
              <path
                d={`M ${size * 0.866} 0 L ${size * 1.732} ${size * 0.5} L ${size * 1.732} ${size * 1.5} L ${size * 0.866} ${size * 2} L 0 ${size * 1.5} L 0 ${size * 0.5} Z
                   M ${size * 0.866} ${size * 3} L ${size * 1.732} ${size * 2.5} L ${size * 1.732} ${size * 1.5} L ${size * 0.866} ${size * 2} L 0 ${size * 1.5} L 0 ${size * 2.5} Z`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                className="text-zinc-800 dark:text-zinc-200"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hexagon-pattern)" />
        </svg>
      </motion.div>
      {children}
    </div>
  );
};

export const HexagonPattern = memo(HexagonPatternComponent);
export default HexagonPattern;
