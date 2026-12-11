import React from 'react';
import { Breadcrumbs } from './Breadcrumbs';
import { ProfileDropdown } from './ProfileDropdown';
import { Notification01Icon, Sun01Icon, Moon01Icon, Menu01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { useThemeStore } from '../../store/themeStore';
import { useNavigationStore } from '../../store/navigationStore';
import { Link } from 'react-router-dom';

export const Topbar: React.FC = () => {
  const { theme, toggleTheme } = useThemeStore();
  const { toggleMobile } = useNavigationStore();

  return (
    <header className="h-14 w-full bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-3 sm:px-4 flex items-center justify-between sticky top-0 z-30 font-sans min-w-0 overflow-hidden">
      {/* Left: Mobile Menu Toggle & Dynamic Breadcrumbs */}
      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1 mr-2 overflow-hidden">
        <Button
          onClick={toggleMobile}
          variant="ghost"
          size="icon"
          className="h-8 w-8 md:hidden text-zinc-500 hover:text-zinc-900 dark:hover:text-white shrink-0"
        >
          <Menu01Icon size={18} />
        </Button>

        <Breadcrumbs />
      </div>

      {/* Right: Actions, Theme, Notifications & User Profile */}
      <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
        {/* Theme Switcher */}
        <Button
          onClick={toggleTheme}
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
        >
          {theme === 'dark' ? <Sun01Icon size={18} /> : <Moon01Icon size={18} />}
        </Button>

        {/* Notification Bell Link */}
        <Link to="/notifications" className="shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 relative cursor-pointer"
          >
            <Notification01Icon size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </Button>
        </Link>

        {/* Profile Menu */}
        <div className="shrink-0">
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
};
