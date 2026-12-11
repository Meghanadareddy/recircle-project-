import React, { memo } from 'react';
import { GridBackground } from './GridBackground';
import { BoxGridBackground } from './BoxGridBackground';
import { HexagonPattern } from './HexagonPattern';
import { DotBackground } from './DotBackground';
import { MeshBackground } from './MeshBackground';
import { GradientBackground } from './GradientBackground';
import { NoiseBackground } from './NoiseBackground';
import { HeroBackground } from './HeroBackground';

export type BackgroundVariant =
  | 'grid'
  | 'boxes'
  | 'hexagon'
  | 'dots'
  | 'hero'
  | 'analytics'
  | 'mesh'
  | 'glow'
  | 'minimal'
  | 'auth'
  | 'empty'
  | 'fullscreen';

export interface BackgroundProviderProps {
  id?: string;
  variant?: BackgroundVariant;
  preset?: BackgroundVariant;
  className?: string;
  animated?: boolean;
  intensity?: 'low' | 'medium' | 'high';
  children?: React.ReactNode;
}

export const BackgroundProviderComponent: React.FC<BackgroundProviderProps> = ({
  id,
  variant = 'grid',
  preset,
  className = '',
  animated = true,
  intensity = 'low',
  children,
}) => {
  const activeVariant = preset || variant;

  const renderVariant = () => {
    switch (activeVariant) {
      case 'hero':
        return <HeroBackground animated={animated} className={className}>{children}</HeroBackground>;

      case 'boxes':
        return (
          <BoxGridBackground animated={animated} className={className}>
            <NoiseBackground intensity="low">{children}</NoiseBackground>
          </BoxGridBackground>
        );

      case 'hexagon':
        return (
          <HexagonPattern animated={animated} className={className}>
            <NoiseBackground intensity="low">{children}</NoiseBackground>
          </HexagonPattern>
        );

      case 'dots':
        return (
          <DotBackground animated={animated} intensity={intensity} className={className}>
            <NoiseBackground intensity="low">{children}</NoiseBackground>
          </DotBackground>
        );

      case 'mesh':
        return (
          <MeshBackground animated={animated} intensity={intensity} className={className}>
            <NoiseBackground intensity="low">{children}</NoiseBackground>
          </MeshBackground>
        );

      case 'glow':
        return (
          <GradientBackground position="all" intensity={intensity} className={className}>
            <NoiseBackground intensity="low">{children}</NoiseBackground>
          </GradientBackground>
        );

      case 'auth':
        return (
          <div className={`relative min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white transition-colors duration-300 ${className}`}>
            <MeshBackground animated={animated} intensity="high">
              <GradientBackground position="center" intensity="high">
                <NoiseBackground intensity="medium">{children}</NoiseBackground>
              </GradientBackground>
            </MeshBackground>
          </div>
        );

      case 'analytics':
        return (
          <div className={`relative w-full h-full ${className}`}>
            <GridBackground animated={animated} intensity="low">
              <GradientBackground position="top-right" intensity="low">
                <NoiseBackground intensity="low">{children}</NoiseBackground>
              </GradientBackground>
            </GridBackground>
          </div>
        );

      case 'minimal':
      case 'fullscreen':
        return (
          <div className={`relative min-h-screen w-full bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white transition-colors duration-300 ${className}`}>
            <NoiseBackground intensity="low">{children}</NoiseBackground>
          </div>
        );

      case 'grid':
      default:
        return (
          <div className={`relative w-full h-full ${className}`}>
            <GridBackground animated={animated} intensity={intensity}>
              <NoiseBackground intensity="low">{children}</NoiseBackground>
            </GridBackground>
          </div>
        );
    }
  };

  return (
    <div id={id} className="w-full relative">
      {renderVariant()}
    </div>
  );
};

export const BackgroundProvider = memo(BackgroundProviderComponent);
