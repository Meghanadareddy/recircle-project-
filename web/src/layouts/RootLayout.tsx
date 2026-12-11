import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Sidebar } from '../components/layout/Sidebar';
import { Navbar } from '../components/layout/Navbar';
import { PageTransition } from '../components/common/PageTransition';

export interface RootLayoutProps {
  children?: React.ReactNode;
}

export const RootLayout: React.FC<RootLayoutProps> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white flex flex-col font-sans transition-colors duration-300">
      {/* Top Navbar */}
      <Navbar />

      <div className="flex flex-1 pt-16">
        {/* Collapsible Motion Sidebar */}
        <Sidebar />

        {/* Main Content Viewport */}
        <main className="flex-1 transition-all duration-300 p-4 sm:p-6 lg:p-8 lg:ml-64">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              {children || <Outlet />}
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default RootLayout;
