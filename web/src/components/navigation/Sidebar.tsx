import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigationStore } from '../../store/navigationStore';
import { NAVIGATION_CONFIG } from '../../config/navigation.config';
import { SidebarHeader } from './SidebarHeader';
import { SidebarSearch } from './SidebarSearch';
import { SidebarGroup } from './SidebarGroup';
import { SidebarFooter } from './SidebarFooter';

export const Sidebar: React.FC = () => {
  const { user } = useAuthStore();
  const { isCollapsed, toggleCollapse, searchQuery, setSearchQuery, setMobileOpen } = useNavigationStore();

  const userRole = (user?.role || 'user') as 'user' | 'factory' | 'admin';

  // Filter menu groups and items based on current role and search query
  const filteredGroups = NAVIGATION_CONFIG.map((group) => {
    if (!group.roles.includes(userRole)) return null;

    const groupItems = group.items.filter((item) => {
      if (!item.roles.includes(userRole)) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchKeyword = item.keywords?.some((k) => k.toLowerCase().includes(q));
      return matchTitle || matchKeyword;
    });

    if (groupItems.length === 0) return null;

    return {
      ...group,
      items: groupItems,
    };
  }).filter(Boolean);

  return (
    <aside
      className={`hidden md:flex sticky top-0 left-0 z-40 h-screen bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border-r border-zinc-200 dark:border-zinc-800 flex-col justify-between transition-all duration-300 font-sans shadow-xl shrink-0 ${
        isCollapsed ? 'w-16' : 'w-56'
      }`}
    >
      {/* 1. Header & Brand */}
      <SidebarHeader isCollapsed={isCollapsed} onToggleCollapse={toggleCollapse} />

      {/* 2. Real-time Search */}
      <SidebarSearch isCollapsed={isCollapsed} searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* 3. Navigation Groups (Hidden Scrollbar) */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {filteredGroups.map((group, idx) => (
          <SidebarGroup key={idx} group={group!} isCollapsed={isCollapsed} onItemClick={() => setMobileOpen(false)} />
        ))}
      </div>

      {/* 4. Footer & Profile */}
      <SidebarFooter isCollapsed={isCollapsed} />
    </aside>
  );
};
