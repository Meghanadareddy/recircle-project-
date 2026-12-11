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

export const HeroBackgroundComponent: React.FC<BackgroundProps> = ({
  className = '',
  animated = true,
  opacity = 0.05,
  children,
}) => {
  return (
    <div className={`relative w-full overflow-hidden bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white transition-colors duration-300 ${className}`}>
      {/* Dynamic Ambient Glow Gradients */}
      <motion.div
        animate={animated ? { opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] } : undefined}
        transition={{ duration: 10, ease: 'easeInOut', repeat: Infinity }}
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-emerald-500/15 via-teal-500/10 to-transparent blur-3xl pointer-events-none rounded-full"
      />

      <motion.div
        animate={animated ? { opacity: [0.2, 0.4, 0.2] } : undefined}
        transition={{ duration: 8, ease: 'easeInOut', repeat: Infinity, delay: 2 }}
        className="absolute top-1/4 -left-40 w-[500px] h-[500px] bg-emerald-600/10 blur-3xl pointer-events-none rounded-full"
      />

      {/* Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity,
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }}
      />

      {children}
    </div>
  );
};

export const HeroBackground = memo(HeroBackgroundComponent);
