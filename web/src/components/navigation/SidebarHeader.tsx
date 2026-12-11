import React from 'react';
import { Link } from 'react-router-dom';
import { SidebarLeftIcon, SidebarRightIcon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { AppLogo } from '../common/AppLogo';

interface SidebarHeaderProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({ isCollapsed, onToggleCollapse }) => {
  if (isCollapsed) {
    return (
      <div className="h-14 w-full flex items-center justify-center border-b border-zinc-200 dark:border-zinc-800 font-mono shrink-0 relative group">
        <button
          onClick={onToggleCollapse}
          title="Expand Sidebar"
          className="w-10 h-10 rounded-md flex items-center justify-center hover:bg-emerald-500/10 hover:border hover:border-emerald-500/30 transition-all cursor-pointer relative"
        >
          {/* Logo (Default) */}
          <div className="group-hover:opacity-0 transition-opacity duration-200">
            <AppLogo size={26} showText={false} animated={false} />
          </div>

          {/* Expand Icon (Shown on Hover) */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-emerald-500">
            <SidebarRightIcon size={18} />
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 font-mono shrink-0">
      <Link to="/" className="flex items-center overflow-hidden">
        <AppLogo size={28} showText={true} animated={false} />
      </Link>

      <Button
        onClick={onToggleCollapse}
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-zinc-500 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-500/10 cursor-pointer hidden md:flex"
        title="Collapse Sidebar"
      >
        <SidebarLeftIcon size={18} />
      </Button>
    </div>
  );
};
