import React from 'react';
import {
  Search01Icon,
  FilterIcon,
  GridIcon,
  Menu01Icon,
} from 'hugeicons-react';
import { Button } from '../ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface CategoryToolbarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  viewMode: 'grid' | 'list';
  setViewMode: (v: 'grid' | 'list') => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  onOpenFilters: () => void;
}

export const CategoryToolbar: React.FC<CategoryToolbarProps> = ({
  searchQuery,
  setSearchQuery,
  viewMode,
  setViewMode,
  sortBy,
  setSortBy,
  onOpenFilters,
}) => {
  return (
    <div className="sticky top-16 z-30 p-3 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
      {/* Search Bar Input */}
      <div className="relative w-full sm:w-80">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
          <Search01Icon size={16} />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search categories (PET, Paper, Metals...)..."
          className="w-full pl-9 pr-4 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
        />
      </div>

      {/* Controls: View Toggle, Sort & Filter Sheet Button */}
      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2">
        {/* Shadcn UI Select Component for Sorting */}
        <Select value={sortBy} onValueChange={(val) => { if (val) setSortBy(val); }}>
          <SelectTrigger className="w-48 h-9 bg-zinc-50 dark:bg-zinc-950 text-xs border-zinc-300 dark:border-zinc-800 font-sans">
            <SelectValue placeholder="Sort categories..." />
          </SelectTrigger>
          <SelectContent align="end" className="bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-xs font-sans">
            <SelectItem value="popular">Most Popular</SelectItem>
            <SelectItem value="highest_rewards">Highest Rewards (PTS/KG)</SelectItem>
            <SelectItem value="name_asc">Alphabetical (A - Z)</SelectItem>
          </SelectContent>
        </Select>

        {/* View Mode Toggle */}
        <div className="flex items-center space-x-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-md border border-zinc-200 dark:border-zinc-700">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-sm transition-all cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
            }`}
            title="Grid View"
          >
            <GridIcon size={14} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-sm transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
            }`}
            title="List View"
          >
            <Menu01Icon size={14} />
          </button>
        </div>

        {/* Filter Sheet Trigger */}
        <Button
          size="sm"
          variant="outline"
          onClick={onOpenFilters}
          className="border-zinc-300 dark:border-zinc-700 text-xs font-semibold"
          leftIcon={<FilterIcon size={14} />}
        >
          Filters
        </Button>
      </div>
    </div>
  );
};
