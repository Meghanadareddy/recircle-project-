import React, { useState, useEffect } from 'react';
import { Search01Icon, Cancel01Icon } from 'hugeicons-react';
import { Input } from '../ui/input';

interface NotificationSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const NotificationSearch: React.FC<NotificationSearchProps> = ({
  searchQuery,
  onSearchChange,
}) => {
  const [inputVal, setInputVal] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(inputVal);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputVal, onSearchChange]);

  return (
    <div className="relative font-mono text-xs">
      <Search01Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
      <Input
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        placeholder="Search notification alerts by title, description, pickup ref, or category..."
        className="pl-9 pr-9 h-10 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-xs font-mono"
      />
      {inputVal && (
        <button
          onClick={() => {
            setInputVal('');
            onSearchChange('');
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
        >
          <Cancel01Icon size={14} />
        </button>
      )}
    </div>
  );
};
