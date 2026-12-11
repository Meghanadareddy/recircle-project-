import React from 'react';
import { SidebarProvider } from '../ui/sidebar';
import { AppSidebar } from '../app-sidebar';

export const Sidebar: React.FC = () => {
  return (
    <SidebarProvider>
      <AppSidebar />
    </SidebarProvider>
  );
};

export default Sidebar;
