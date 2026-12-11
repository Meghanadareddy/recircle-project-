import React from 'react';
import { RootLayout } from './RootLayout';

export interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return <RootLayout>{children}</RootLayout>;
};

export default DashboardLayout;
