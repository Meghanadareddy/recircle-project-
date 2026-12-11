import React from 'react';
import {
  Search01Icon,
  Sun01Icon,
  Moon02Icon,
  Notification03Icon,
  Menu01Icon,
  Wallet02Icon,
} from 'hugeicons-react';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { useSidebar } from '../ui/sidebar';
import { useNavigate } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { toggleSidebar, isMobile } = useSidebar();
  const navigate = useNavigate();

  return (
    <header className="h-14 md:h-16 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20 px-4 md:px-6 flex items-center justify-between">
      {/* Left: Mobile Toggle + Search */}
      <div className="flex items-center space-x-3">
        {/* Mobile Sidebar Trigger — only visible on mobile */}
        {isMobile && (
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-md text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            title="Open Menu"
          >
            <Menu01Icon size={22} />
          </button>
        )}

        {/* Global Search Input */}
        <div className="relative hidden md:block w-72">
          <Search01Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search waste categories, factories..."
            className="w-full pl-9 pr-4 py-2 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-2 md:space-x-3">
        {/* Wallet Balance Chip */}
        <div
          onClick={() => navigate('/rewards')}
          className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 cursor-pointer hover:opacity-90 transition-all"
        >
          <Wallet02Icon size={16} />
          <span className="text-xs font-bold">{user?.reward_points ?? 0} pts</span>
          <span className="text-[10px] opacity-75 hidden lg:inline">(₹{(user?.wallet_balance ?? 0).toLocaleString('en-IN')})</span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title="Toggle Dark/Light Mode"
          className="p-2 rounded-md text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun01Icon size={20} /> : <Moon02Icon size={20} />}
        </button>

        {/* Notifications Icon Button */}
        <button
          onClick={() => navigate('/notifications')}
          title="Notifications"
          className="relative p-2 rounded-md text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
        >
          <Notification03Icon size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </button>
      </div>
    </header>
  );
};
