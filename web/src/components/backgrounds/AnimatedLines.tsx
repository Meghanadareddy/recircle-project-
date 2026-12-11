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

export const AnimatedLinesComponent: React.FC<BackgroundProps> = ({
  className = '',
  animated = true,
  opacity = 0.08,
  children,
}) => {
  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <motion.div
        animate={animated ? { x: [-20, 20, -20] } : undefined}
        transition={
          animated
            ? {
                duration: 40,
                ease: 'easeInOut',
                repeat: Infinity,
              }
            : undefined
        }
        className="absolute inset-0 pointer-events-none"
        style={{ opacity }}
      >
        <svg width="100%" height="100%" viewBox="0 0 800 800" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M -100 200 C 200 100 400 300 900 100"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="8 8"
            className="text-emerald-500/40"
          />
          <path
            d="M -100 400 C 300 300 500 500 900 300"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-emerald-400/30"
          />
          <path
            d="M -100 600 C 200 500 600 700 900 500"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="12 12"
            className="text-zinc-500/20"
          />
        </svg>
      </motion.div>
      {children}
    </div>
  );
};

export const AnimatedLines = memo(AnimatedLinesComponent);
export default AnimatedLines;
