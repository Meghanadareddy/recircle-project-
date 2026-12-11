import React from 'react';
import { motion } from 'framer-motion';

export interface MeshBackgroundProps {
  className?: string;
  animated?: boolean;
  intensity?: 'low' | 'medium' | 'high';
  themeAware?: boolean;
  children?: React.ReactNode;
}

export const MeshBackground: React.FC<MeshBackgroundProps> = ({
  className = '',
  animated = true,
  intensity = 'medium',
  children,
}) => {
  const getBlur = () => {
    switch (intensity) {
      case 'high':
        return 'blur-3xl opacity-20 dark:opacity-25';
      case 'low':
        return 'blur-2xl opacity-8 dark:opacity-12';
      default:
        return 'blur-3xl opacity-12 dark:opacity-18';
    }
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Blurred Mesh Gradient Spheres */}
      <motion.div
        animate={
          animated
            ? {
                x: [0, 40, -20, 0],
                y: [0, -30, 30, 0],
                scale: [1, 1.1, 0.95, 1],
              }
            : undefined
        }
        transition={
          animated
            ? {
                duration: 25,
                ease: 'easeInOut',
                repeat: Infinity,
              }
            : undefined
        }
        className={`absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/30 dark:bg-emerald-400/25 pointer-events-none ${getBlur()}`}
      />

      <motion.div
        animate={
          animated
            ? {
                x: [0, -35, 25, 0],
                y: [0, 35, -25, 0],
                scale: [1, 0.9, 1.05, 1],
              }
            : undefined
        }
        transition={
          animated
            ? {
                duration: 30,
                ease: 'easeInOut',
                repeat: Infinity,
              }
            : undefined
        }
        className={`absolute -bottom-32 -right-32 w-[30rem] h-[30rem] rounded-full bg-emerald-600/20 dark:bg-emerald-500/20 pointer-events-none ${getBlur()}`}
      />

      <div className={`absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-zinc-400/10 dark:bg-zinc-700/15 pointer-events-none ${getBlur()}`} />

      {children}
    </div>
  );
};

export default MeshBackground;
