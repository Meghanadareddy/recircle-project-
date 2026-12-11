import React from 'react';
import { motion } from 'framer-motion';

export interface DotBackgroundProps {
  className?: string;
  animated?: boolean;
  intensity?: 'low' | 'medium' | 'high';
  themeAware?: boolean;
  children?: React.ReactNode;
}

export const DotBackground: React.FC<DotBackgroundProps> = ({
  className = '',
  animated = true,
  intensity = 'low',
  themeAware = true,
  children,
}) => {
  const getOpacity = () => {
    switch (intensity) {
      case 'high':
        return 'opacity-20 dark:opacity-25';
      case 'medium':
        return 'opacity-10 dark:opacity-15';
      default:
        return 'opacity-5 dark:opacity-8';
    }
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Dot Matrix Pattern Layer */}
      <motion.div
        animate={animated ? { opacity: [0.8, 1, 0.8] } : undefined}
        transition={
          animated
            ? {
                duration: 8,
                ease: 'easeInOut',
                repeat: Infinity,
              }
            : undefined
        }
        className={`absolute inset-0 pointer-events-none ${
          themeAware ? 'bg-dot-pattern-light dark:bg-dot-pattern-dark' : 'bg-dot-pattern-dark'
        } ${getOpacity()}`}
      />
      {children}
    </div>
  );
};

export default DotBackground;
