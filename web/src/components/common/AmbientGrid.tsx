import React from 'react';
import { motion } from 'framer-motion';

export interface AmbientGridProps {
  className?: string;
  glowColor?: 'emerald' | 'teal' | 'amber' | 'blue';
  showGrid?: boolean;
  children?: React.ReactNode;
}

export const AmbientGrid: React.FC<AmbientGridProps> = ({
  className = '',
  glowColor = 'emerald',
  showGrid = true,
  children,
}) => {
  const getGlowColorClass = () => {
    switch (glowColor) {
      case 'teal':
        return 'from-teal-500/15 via-emerald-500/10 to-transparent';
      case 'amber':
        return 'from-amber-500/15 via-emerald-500/10 to-transparent';
      case 'blue':
        return 'from-sky-500/15 via-teal-500/10 to-transparent';
      default:
        return 'from-emerald-500/15 via-teal-500/10 to-transparent';
    }
  };

  return (
    <div className={`relative w-full overflow-hidden bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white transition-colors duration-300 ${className}`}>
      {/* 1. Dynamic Ambient Radial Glow */}
      <motion.div
        animate={{ opacity: [0.35, 0.65, 0.35], scale: [1, 1.05, 1] }}
        transition={{ duration: 10, ease: 'easeInOut', repeat: Infinity }}
        className={`absolute -top-36 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-b ${getGlowColorClass()} blur-3xl pointer-events-none rounded-full`}
      />

      {/* 2. Fine 1px Grid Lines */}
      {showGrid && (
        <div className="absolute inset-0 pointer-events-none bg-grid-pattern-light dark:bg-grid-pattern-dark opacity-10 dark:opacity-20" />
      )}

      {children}
    </div>
  );
};

export default AmbientGrid;
