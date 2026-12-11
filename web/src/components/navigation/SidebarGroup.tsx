import React from 'react';
import { SidebarItem } from './SidebarItem';
import type { NavGroup } from '../../config/navigation.config';

interface SidebarGroupProps {
  group: NavGroup;
  isCollapsed: boolean;
  onItemClick?: () => void;
}

export const SidebarGroup: React.FC<SidebarGroupProps> = ({ group, isCollapsed, onItemClick }) => {
  if (group.items.length === 0) return null;

  return (
    <div className="space-y-1 py-2 font-mono">
      {!isCollapsed && (
        <h4 className="px-3 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
          {group.groupTitle}
        </h4>
      )}
      <div className="space-y-0.5">
        {group.items.map((item) => (
          <SidebarItem key={item.href} item={item} isCollapsed={isCollapsed} onItemClick={onItemClick} />
        ))}
      </div>
    </div>
  );
};
