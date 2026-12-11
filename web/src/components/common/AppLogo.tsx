import React, { memo } from 'react';
import { motion } from 'framer-motion';

export interface AppLogoProps {
  size?: number;
  animated?: boolean;
  showText?: boolean;
  showSubtitle?: boolean;
  className?: string;
  onClick?: () => void;
}

export const AppLogoComponent: React.FC<AppLogoProps> = ({
  size = 40,
  animated = true,
  showText = false,
  showSubtitle = false,
  className = '',
  onClick,
}) => {
  // Arrow path geometry definition (Base Arrow centered at top 120deg slice)
  const baseArrowPath =
    'M 50 15 C 69.3 15 85 30.7 85 50 C 85 54.2 84.2 58.2 82.8 62 L 89 65 L 74 76 L 71 58 L 76.8 61 C 78.2 57.6 79 53.9 79 50 C 79 34 66 21 50 21 C 47.4 21 44.9 21.3 42.5 22 L 40.5 15.5 C 43.5 15.2 46.7 15 50 15 Z';

  return (
    <div
      onClick={onClick}
      role="img"
      aria-label="ReCircle Logo"
      className={`inline-flex items-center space-x-3 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.85, filter: 'blur(4px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
      >
        {/* Ambient Glow Aura */}
        <div
          className="absolute inset-0 rounded-full bg-emerald-500/20 dark:bg-emerald-400/20 blur-md pointer-events-none"
          style={{ transform: 'scale(1.2)' }}
        />

        {/* Circular Motion SVG Container */}
        <motion.div
          animate={animated ? { rotate: 360 } : { rotate: 0 }}
          transition={
            animated
              ? {
                  duration: 22,
                  ease: 'linear',
                  repeat: Infinity,
                }
              : undefined
          }
          className="relative w-full h-full flex items-center justify-center text-emerald-600 dark:text-emerald-400"
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            {/* Outer Subtle Flow Track */}
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 6"
              className="opacity-25"
            />

            {/* 3 Mathematically Perfect Symmetrical Recycle Arrows */}
            <g fill="currentColor">
              {/* Arrow 1: 0 deg */}
              <path d={baseArrowPath} />

              {/* Arrow 2: 120 deg rotation */}
              <path d={baseArrowPath} transform="rotate(120 50 50)" />

              {/* Arrow 3: 240 deg rotation */}
              <path d={baseArrowPath} transform="rotate(240 50 50)" />
            </g>

            {/* Central Eco Core Node */}
            <circle cx="50" cy="50" r="14" fill="currentColor" className="opacity-10" />
            <circle cx="50" cy="50" r="5" fill="currentColor" />
          </svg>
        </motion.div>
      </motion.div>

      {/* Optional Brand Text & Subtitle */}
      {showText && (
        <div className="flex flex-col">
          <span className="text-lg font-extrabold tracking-tight text-base-content leading-none">
            Re<span className="text-emerald-600 dark:text-emerald-400">Circle</span>
          </span>
          {showSubtitle && (
            <span className="text-[10px] font-semibold text-base-content/60 tracking-wider uppercase mt-1">
              Recycle • Reward • Renew
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const AppLogo = memo(AppLogoComponent);
export default AppLogo;
