import React from 'react';
import { Sheet, SheetContent, SheetTitle } from '../ui/sheet';
import { useNavigationStore } from '../../store/navigationStore';
import { useAuthStore } from '../../store/authStore';
import { NAVIGATION_CONFIG } from '../../config/navigation.config';
import { AppLogo } from '../common/AppLogo';
import { SidebarGroup } from './SidebarGroup';
import { SidebarFooter } from './SidebarFooter';

export const MobileSidebar: React.FC = () => {
  const { isMobileOpen, setMobileOpen, searchQuery } = useNavigationStore();
  const { user } = useAuthStore();

  const userRole = (user?.role || 'user') as 'user' | 'factory' | 'admin';

  const filteredGroups = NAVIGATION_CONFIG.map((group) => {
    if (!group.roles.includes(userRole)) return null;

    const groupItems = group.items.filter((item) => {
      if (!item.roles.includes(userRole)) return false;
      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.keywords?.some((k) => k.toLowerCase().includes(q))
      );
    });

    if (groupItems.length === 0) return null;

    return {
      ...group,
      items: groupItems,
    };
  }).filter(Boolean);

  return (
    <Sheet open={isMobileOpen} onOpenChange={setMobileOpen}>
      <SheetContent side="left" className="w-60 p-0 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 flex flex-col justify-between font-sans">
        <SheetTitle className="sr-only">Mobile Navigation Sidebar</SheetTitle>

        {/* Mobile Header */}
        <div className="h-14 px-4 flex items-center border-b border-zinc-200 dark:border-zinc-800 font-mono shrink-0">
          <AppLogo size={28} showText={true} animated={false} />
        </div>

        {/* Mobile Nav Items (Hidden Scrollbar) */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {filteredGroups.map((group, idx) => (
            <SidebarGroup
              key={idx}
              group={group!}
              isCollapsed={false}
              onItemClick={() => setMobileOpen(false)}
            />
          ))}
        </div>

        {/* Mobile Footer */}
        <SidebarFooter isCollapsed={false} />
      </SheetContent>
    </Sheet>
  );
};
