import React from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '../components/navigation/AdminSidebar';
import { MobileSidebar } from '../components/navigation/MobileSidebar';
import { Topbar } from '../components/navigation/Topbar';
import { BackgroundProvider } from '../components/backgrounds/BackgroundProvider';

export const AdminLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full bg-zinc-950 text-white font-sans">
      {/* Super Admin Dedicated Sidebar */}
      <AdminSidebar />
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

export default AdminLayout;
