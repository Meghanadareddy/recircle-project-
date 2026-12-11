import React, { memo } from 'react';
import { GradientBackground } from './GradientBackground';

export interface BackgroundProps {
  className?: string;
  animated?: boolean;
  opacity?: number;
  size?: number;
  blur?: boolean;
  children?: React.ReactNode;
}

export const GlowBackgroundComponent: React.FC<BackgroundProps> = (props) => {
  return <GradientBackground {...props} />;
};

export const GlowBackground = memo(GlowBackgroundComponent);
export default GlowBackground;
