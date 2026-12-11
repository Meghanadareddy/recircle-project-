import React from 'react';

export interface GradientBackgroundProps {
  className?: string;
  position?: 'top-left' | 'top-right' | 'bottom-center' | 'center' | 'all';
  intensity?: 'low' | 'medium' | 'high';
  children?: React.ReactNode;
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  className = '',
  position = 'all',
  intensity = 'medium',
  children,
}) => {
  const getOpacity = () => {
    switch (intensity) {
      case 'high':
        return 'opacity-25 dark:opacity-35';
      case 'low':
        return 'opacity-8 dark:opacity-12';
      default:
        return 'opacity-15 dark:opacity-20';
    }
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {(position === 'top-left' || position === 'all') && (
        <div className={`absolute top-0 left-0 w-96 h-96 rounded-full bg-radial from-emerald-500/30 to-transparent blur-3xl pointer-events-none ${getOpacity()}`} />
      )}

      {(position === 'top-right' || position === 'all') && (
        <div className={`absolute top-0 right-0 w-[28rem] h-[28rem] rounded-full bg-radial from-emerald-600/25 to-transparent blur-3xl pointer-events-none ${getOpacity()}`} />
      )}

      {(position === 'bottom-center' || position === 'all') && (
        <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[32rem] h-64 rounded-full bg-radial from-emerald-500/20 to-transparent blur-3xl pointer-events-none ${getOpacity()}`} />
      )}

      {position === 'center' && (
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36rem] h-[36rem] rounded-full bg-radial from-emerald-500/20 via-zinc-800/5 to-transparent blur-3xl pointer-events-none ${getOpacity()}`} />
      )}

      {children}
    </div>
  );
};

export default GradientBackground;
