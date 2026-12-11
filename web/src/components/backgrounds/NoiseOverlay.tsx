import React, { memo } from 'react';
import { NoiseBackground } from './NoiseBackground';

export interface BackgroundProps {
  className?: string;
  animated?: boolean;
  opacity?: number;
  size?: number;
  blur?: boolean;
  children?: React.ReactNode;
}

export const NoiseOverlayComponent: React.FC<BackgroundProps> = (props) => {
  return <NoiseBackground {...props} />;
};

export const NoiseOverlay = memo(NoiseOverlayComponent);
export default NoiseOverlay;
