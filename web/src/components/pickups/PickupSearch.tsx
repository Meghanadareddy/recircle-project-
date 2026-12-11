import React, { useState, useEffect } from 'react';
import { Search01Icon, Cancel01Icon } from 'hugeicons-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface PickupSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const PickupSearch: React.FC<PickupSearchProps> = ({
  searchQuery,
  onSearchChange,
}) => {
  const [inputValue, setInputValue] = useState(searchQuery);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(inputValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue, onSearchChange]);

  const handleClear = () => {
    setInputValue('');
    onSearchChange('');
  };

  return (
    <div className="relative w-full">
      <div className="relative flex items-center font-mono">
        <Search01Icon size={18} className="absolute left-3.5 text-zinc-400 pointer-events-none" />
        <Input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search by pickup ID, factory center name, material category, city, or driver name..."
          className="pl-10 pr-20 h-12 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-sm font-medium text-zinc-900 dark:text-white rounded-md shadow-xs focus:ring-2 focus:ring-emerald-500/20"
        />
        {inputValue && (
          <div className="absolute right-3">
            <Button
              onClick={handleClear}
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <Cancel01Icon size={14} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
