import React, { useState, useEffect, useRef } from 'react';
import { Search01Icon, Cancel01Icon } from 'hugeicons-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { SearchSuggestions } from './SearchSuggestions';
import { RecentSearches, saveRecentSearch } from './RecentSearches';
import { useSearchFactories } from '../../hooks/useFactory';

interface FactorySearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectFactory?: (factory: any) => void;
}

export const FactorySearch: React.FC<FactorySearchProps> = ({
  searchQuery,
  onSearchChange,
  onSelectFactory,
}) => {
  const [inputValue, setInputValue] = useState(searchQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Sync prop changes
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  // Debounced search query for autocompletion suggestions
  const [debouncedTerm, setDebouncedTerm] = useState(inputValue);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(inputValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue]);

  // Query backend search API for live suggestions
  const { data, isLoading } = useSearchFactories(
    debouncedTerm.trim().length >= 2 ? { search: debouncedTerm, limit: 6 } : undefined
  );
  const suggestions = data?.items || [];

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && suggestions[selectedIndex]) {
        handleSelect(suggestions[selectedIndex]);
      } else {
        saveRecentSearch(inputValue);
        onSearchChange(inputValue);
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSelect = (factory: any) => {
    saveRecentSearch(factory.name);
    setInputValue(factory.name);
    onSearchChange(factory.name);
    if (onSelectFactory) {
      onSelectFactory(factory);
    }
    setIsOpen(false);
  };

  const handleClear = () => {
    setInputValue('');
    onSearchChange('');
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full space-y-3">
      {/* Main Command-Style Search Bar Input */}
      <div className="relative flex items-center">
        <Search01Icon size={18} className="absolute left-3.5 text-zinc-400 pointer-events-none" />
        <Input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            onSearchChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search by facility name, city, district, pincode, or waste material category..."
          className="pl-10 pr-20 h-12 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-sm font-medium text-zinc-900 dark:text-white rounded-md shadow-xs focus:ring-2 focus:ring-emerald-500/20"
        />

        <div className="absolute right-2 flex items-center space-x-1">
          {inputValue && (
            <Button
              onClick={handleClear}
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <Cancel01Icon size={14} />
            </Button>
          )}

          <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono text-zinc-400 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Popover Autocomplete Dropdown */}
      {isOpen && debouncedTerm.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xl overflow-hidden">
          <SearchSuggestions
            suggestions={suggestions}
            isLoading={isLoading}
            selectedIndex={selectedIndex}
            onSelect={handleSelect}
          />
        </div>
      )}

      {/* Recent Searches Chips */}
      {!isOpen && (
        <RecentSearches
          onSelectSearch={(term) => {
            setInputValue(term);
            onSearchChange(term);
          }}
        />
      )}
    </div>
  );
};
