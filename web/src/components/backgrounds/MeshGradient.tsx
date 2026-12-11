import React, { memo } from 'react';
import { MeshBackground } from './MeshBackground';

export interface BackgroundProps {
  className?: string;
  animated?: boolean;
  opacity?: number;
  size?: number;
  blur?: boolean;
  children?: React.ReactNode;
}

export const MeshGradientComponent: React.FC<BackgroundProps> = (props) => {
  return <MeshBackground {...props} />;
};

export const MeshGradient = memo(MeshGradientComponent);
export default MeshGradient;
