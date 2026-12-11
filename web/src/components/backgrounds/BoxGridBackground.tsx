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

export const BoxGridBackgroundComponent: React.FC<BackgroundProps> = ({
  className = '',
  animated = true,
  opacity = 0.06,
  size = 48,
  blur = false,
  children,
}) => {
  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Box Grid SVG Pattern Layer */}
      <motion.div
        animate={animated ? { opacity: [opacity * 0.8, opacity * 1.2, opacity * 0.8] } : undefined}
        transition={
          animated
            ? {
                duration: 6,
                ease: 'easeInOut',
                repeat: Infinity,
              }
            : undefined
        }
        className={`absolute inset-0 pointer-events-none ${blur ? 'blur-xs' : ''}`}
        style={{ opacity }}
      >
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="box-grid-pattern" width={size} height={size} patternUnits="userSpaceOnUse">
              <rect
                x="2"
                y="2"
                width={size - 4}
                height={size - 4}
                rx="4"
                ry="4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                className="text-zinc-900 dark:text-white"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#box-grid-pattern)" />
        </svg>
      </motion.div>
      {children}
    </div>
  );
};

export const BoxGridBackground = memo(BoxGridBackgroundComponent);
export default BoxGridBackground;
