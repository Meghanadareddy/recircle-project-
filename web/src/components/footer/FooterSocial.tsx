import React from 'react';
import {
  Sun01Icon,
  Moon02Icon,
  Globe02Icon,
} from 'hugeicons-react';
import { useThemeStore } from '../../store/themeStore';

export const FooterSocial: React.FC = () => {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-t border-b border-zinc-200 dark:border-zinc-800/80">
      {/* Status Chip */}
      <div className="flex items-center space-x-2 text-xs">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
        </span>
        <span className="font-semibold text-zinc-900 dark:text-white">ReCircle System Operational</span>
        <span className="text-zinc-400">•</span>
        <span className="text-zinc-500 dark:text-zinc-400">99.98% SLA Uptime</span>
      </div>

      {/* Controls: Theme & Language */}
      <div className="flex items-center space-x-3 text-xs">
        <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
          <Globe02Icon size={14} />
          <span className="font-medium">Global (EN)</span>
        </div>

        <button
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="flex items-center space-x-2 px-3 py-1.5 rounded-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun01Icon size={14} className="text-amber-500" /> : <Moon02Icon size={14} />}
          <span className="font-medium capitalize">{theme} Mode</span>
        </button>
      </div>
    </div>
  );
};
