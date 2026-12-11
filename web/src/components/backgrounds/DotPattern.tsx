import React, { memo } from 'react';
import { DotBackground } from './DotBackground';

export interface BackgroundProps {
  className?: string;
  animated?: boolean;
  opacity?: number;
  size?: number;
  blur?: boolean;
  children?: React.ReactNode;
}

export const DotPatternComponent: React.FC<BackgroundProps> = (props) => {
  return <DotBackground {...props} />;
};

export const DotPattern = memo(DotPatternComponent);
export default DotPattern;
