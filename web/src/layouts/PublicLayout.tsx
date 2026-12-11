import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from '../components/common/PageTransition';
import { Footer } from '../components/footer/Footer';

export interface PublicLayoutProps {
  children?: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white font-sans transition-colors duration-300 flex flex-col">
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            {children || <Outlet />}
          </PageTransition>
        </AnimatePresence>
      </main>

      <Footer showNavigationPages={false} />
    </div>
  );
};

export default PublicLayout;
