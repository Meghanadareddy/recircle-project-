import React from 'react';

export interface NoiseBackgroundProps {
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
  children?: React.ReactNode;
}

export const NoiseBackground: React.FC<NoiseBackgroundProps> = ({
  className = '',
  intensity = 'low',
  children,
}) => {
  const getOpacity = () => {
    switch (intensity) {
      case 'high':
        return 'opacity-5';
      case 'medium':
        return 'opacity-3';
      default:
        return 'opacity-2';
    }
  };

  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* Noise Texture Overlay */}
      <div className={`absolute inset-0 bg-noise-overlay pointer-events-none ${getOpacity()}`} />
      {children}
    </div>
  );
};

export default NoiseBackground;
