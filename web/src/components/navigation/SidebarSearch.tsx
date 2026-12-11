import React, { useEffect } from 'react';
import { Search01Icon } from 'hugeicons-react';
import { Input } from '../ui/input';

interface SidebarSearchProps {
  isCollapsed: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const SidebarSearch: React.FC<SidebarSearchProps> = ({
  isCollapsed,
  searchQuery,
  onSearchChange,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('sidebar-search-input');
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (isCollapsed) return null;

  return (
    <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 font-mono">
      <div className="relative">
        <Search01Icon size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <Input
          id="sidebar-search-input"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search nav (Ctrl+K)..."
          className="pl-8 pr-2 h-8 text-[11px] bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-mono"
        />
      </div>
    </div>
  );
};
