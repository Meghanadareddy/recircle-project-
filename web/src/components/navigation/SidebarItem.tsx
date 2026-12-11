import React from 'react';
import { NavLink } from 'react-router-dom';
import { Badge } from '../ui/badge';
import type { NavItem } from '../../config/navigation.config';

interface SidebarItemProps {
  item: NavItem;
  isCollapsed: boolean;
  onItemClick?: () => void;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({ item, isCollapsed, onItemClick }) => {
  const Icon = item.icon;

  if (isCollapsed) {
    return (
      <NavLink
        to={item.href}
        onClick={onItemClick}
        title={item.title}
        className={({ isActive }) =>
          `flex items-center justify-center w-10 h-10 mx-auto rounded-lg transition-all relative group cursor-pointer ${
            isActive
              ? 'bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 font-bold border border-emerald-500/40 shadow-xs'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
          }`
        }
      >
        <Icon size={18} className="shrink-0 transition-transform group-hover:scale-110" />
      </NavLink>
    );
  }

  return (
    <NavLink
      to={item.href}
      onClick={onItemClick}
      className={({ isActive }) =>
        `flex items-center space-x-3 px-3 py-2.5 rounded-lg font-mono text-xs transition-all relative group cursor-pointer ${
          isActive
            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30 shadow-xs'
            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900/80'
        }`
      }
    >
      <Icon size={18} className="shrink-0 transition-transform group-hover:scale-110" />

      <div className="flex items-center justify-between flex-1 min-w-0">
        <span className="truncate">{item.title}</span>
        {item.badge && (
          <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px] px-1.5 py-0 font-bold">
            {item.badge}
          </Badge>
        )}
      </div>
    </NavLink>
  );
};
