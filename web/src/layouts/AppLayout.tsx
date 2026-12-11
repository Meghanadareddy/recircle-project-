import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/navigation/Sidebar';
import { MobileSidebar } from '../components/navigation/MobileSidebar';
import { Topbar } from '../components/navigation/Topbar';
import { BackgroundProvider } from '../components/backgrounds/BackgroundProvider';

export const AppLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans">
      {/* Enterprise Dynamic Role-Aware Sidebar */}
      <Sidebar />
      <MobileSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-200">
        <Topbar />
        <BackgroundProvider preset="grid" intensity="low" className="flex-1">
          <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto animate-fade-in relative z-10">
            <Outlet />
          </main>
        </BackgroundProvider>
      </div>
    </div>
  );
};
