import React from 'react';
import { RootLayout } from './RootLayout';

export interface FactoryLayoutProps {
  children?: React.ReactNode;
}

export const FactoryLayout: React.FC<FactoryLayoutProps> = ({ children }) => {
  return <RootLayout>{children}</RootLayout>;
};

export default FactoryLayout;
