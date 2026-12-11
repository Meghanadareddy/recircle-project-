import React, { useEffect, useState } from 'react';
import { Clock01Icon, Cancel01Icon, Delete02Icon } from 'hugeicons-react';

const LOCAL_STORAGE_KEY = 'recircle_recent_factory_searches';

interface RecentSearchesProps {
  onSelectSearch: (query: string) => void;
}

export const RecentSearches: React.FC<RecentSearchesProps> = ({ onSelectSearch }) => {
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch {
      setHistory([]);
    }
  }, []);

  const removeSearch = (e: React.MouseEvent, item: string) => {
    e.stopPropagation();
    const updated = history.filter((h) => h !== item);
    setHistory(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  const clearAll = () => {
    setHistory([]);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  if (history.length === 0) return null;

  return (
    <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2 text-xs">
      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
        <span className="flex items-center uppercase font-bold text-zinc-500 dark:text-zinc-400">
          <Clock01Icon size={12} className="mr-1 text-emerald-500" /> Recent Searches
        </span>
        <button
          onClick={clearAll}
          className="hover:text-red-500 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Delete02Icon size={12} /> Clear All
        </button>
      </div>

      <div className="flex items-center flex-wrap gap-1.5">
        {history.slice(0, 8).map((item, idx) => (
          <span
            key={idx}
            onClick={() => onSelectSearch(item)}
            className="inline-flex items-center px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all font-mono text-[11px] cursor-pointer group"
          >
            {item}
            <button
              onClick={(e) => removeSearch(e, item)}
              className="ml-1.5 text-zinc-400 hover:text-red-500 p-0.5 rounded transition-colors"
            >
              <Cancel01Icon size={10} />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

export const saveRecentSearch = (query: string) => {
  if (!query || query.trim().length < 2) return;
  try {
    const trimmed = query.trim();
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    let list: string[] = stored ? JSON.parse(stored) : [];
    list = [trimmed, ...list.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 10);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
};
