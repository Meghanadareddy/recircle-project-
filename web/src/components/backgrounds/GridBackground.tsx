import React from 'react';
import { motion } from 'framer-motion';

export interface GridBackgroundProps {
  className?: string;
  animated?: boolean;
  intensity?: 'low' | 'medium' | 'high';
  themeAware?: boolean;
  children?: React.ReactNode;
}

export const GridBackground: React.FC<GridBackgroundProps> = ({
  className = '',
  animated = true,
  intensity = 'low',
  themeAware = true,
  children,
}) => {
  const getOpacity = () => {
    switch (intensity) {
      case 'high':
        return 'opacity-10 dark:opacity-15';
      case 'medium':
        return 'opacity-6 dark:opacity-10';
      default:
        return 'opacity-4 dark:opacity-6';
    }
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* 1px Fine Grid Layer */}
      <motion.div
        animate={animated ? { x: [0, 16, 0], y: [0, 16, 0] } : undefined}
        transition={
          animated
            ? {
                duration: 120,
                ease: 'linear',
                repeat: Infinity,
              }
            : undefined
        }
        className={`absolute -inset-8 pointer-events-none ${
          themeAware ? 'bg-grid-pattern-light dark:bg-grid-pattern-dark' : 'bg-grid-pattern-dark'
        } ${getOpacity()}`}
      />
      {children}
    </div>
  );
};

export default GridBackground;
