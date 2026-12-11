import React from 'react';
import {
  Search01Icon,
  FilterIcon,
  GridIcon,
  MenuSquareIcon,
  TableIcon,
  TimelineIcon,
  Cancel01Icon,
} from 'hugeicons-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

export type ViewMode = 'executive' | 'compact' | 'table' | 'timeline';

interface ListingsToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenFiltersSheet: () => void;
  activeFilterCount: number;
}

const STATUS_TABS = [
  { id: '', label: 'All Listings' },
  { id: 'draft', label: 'Draft / Created' },
  { id: 'requested', label: 'Requested' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'in_transit', label: 'In Transit' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export const ListingsToolbar: React.FC<ListingsToolbarProps> = ({
  searchQuery,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onOpenFiltersSheet,
  activeFilterCount,
}) => {
  return (
    <div className="space-y-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm p-3 md:p-4 shadow-xs">
      {/* Top row: Search, Filter Sheet Button, Sort Dropdown, View Toggles */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Global Search Bar */}
        <div className="relative w-full md:w-80">
          <Search01Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search listing title, category, city..."
            className="w-full pl-9 pr-8 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-sm text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <Cancel01Icon size={14} />
            </button>
          )}
        </div>

        {/* Controls: Filter Sheet, Sort, View Modes */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          {/* Advanced Filter Sheet Trigger Button */}
          <button
            type="button"
            onClick={onOpenFiltersSheet}
            className={`px-3 py-2 border rounded-sm text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer relative ${
              activeFilterCount > 0
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'bg-zinc-50 dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
            }`}
          >
            <FilterIcon size={16} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <Select value={sortBy} onValueChange={(val) => { if (val) onSortChange(val); }}>
            <SelectTrigger className="w-[185px] h-[34px] text-xs font-semibold rounded-sm bg-zinc-50 dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300">
              <SelectValue placeholder="Sort listings" />
            </SelectTrigger>
            <SelectContent className="rounded-sm bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
              <SelectItem value="newest">Sort: Newest First</SelectItem>
              <SelectItem value="oldest">Sort: Oldest First</SelectItem>
              <SelectItem value="highest_rewards">Sort: Highest Rewards</SelectItem>
              <SelectItem value="weight">Sort: Weight (Heavy First)</SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode Toggle Group */}
          <div className="flex items-center p-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-sm border border-zinc-200 dark:border-zinc-700/60">
            <button
              onClick={() => onViewModeChange('executive')}
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === 'executive'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Executive Cards View"
            >
              <GridIcon size={16} />
            </button>

            <button
              onClick={() => onViewModeChange('compact')}
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === 'compact'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Compact View"
            >
              <MenuSquareIcon size={16} />
            </button>

            <button
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Data Table View"
            >
              <TableIcon size={16} />
            </button>

            <button
              onClick={() => onViewModeChange('timeline')}
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Timeline View"
            >
              <TimelineIcon size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom row: Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-t border-zinc-100 dark:border-zinc-800/80 pt-2.5 no-scrollbar">
        {STATUS_TABS.map((tab) => {
          const isActive = selectedStatus === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onStatusChange(tab.id)}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
