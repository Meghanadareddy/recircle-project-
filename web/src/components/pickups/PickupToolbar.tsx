import React from 'react';
import {
  TimelineIcon,
  GridViewIcon,
  Menu01Icon,
  Calendar01Icon,
  Location01Icon,
  RefreshIcon,
  Cancel01Icon,
} from 'hugeicons-react';
import { Button } from '../ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Badge } from '../ui/badge';
import type { PickupFilterState } from './PickupFilterSheet';

export type PickupViewMode = 'timeline' | 'grid' | 'compact' | 'calendar' | 'map';

interface PickupToolbarProps {
  totalResults: number;
  filters: PickupFilterState;
  sortBy: string;
  onSortChange: (sort: string) => void;
  viewMode: PickupViewMode;
  onViewModeChange: (mode: PickupViewMode) => void;
  onRemoveFilter: (key: keyof PickupFilterState) => void;
  onRefresh: () => void;
}

export const PickupToolbar: React.FC<PickupToolbarProps> = ({
  totalResults,
  filters,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onRemoveFilter,
  onRefresh,
}) => {
  return (
    <div className="space-y-3 bg-white dark:bg-zinc-900 p-4 rounded-md border border-zinc-200 dark:border-zinc-800 shadow-xs font-mono text-xs">
      {/* Top Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Results Counter */}
        <div className="flex items-center space-x-2">
          <span className="font-bold text-zinc-900 dark:text-white text-sm">
            {totalResults.toLocaleString()}
          </span>
          <span className="text-zinc-500">Logistics Requests</span>
        </div>

        {/* Right Controls (Sort + View Toggles + Refresh) */}
        <div className="flex items-center space-x-2 flex-wrap">
          {/* Sort Selector */}
          <Select value={sortBy} onValueChange={(val) => val && onSortChange(val)}>
            <SelectTrigger className="h-8 text-xs font-mono w-40 border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent className="text-xs font-mono">
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="status">Lifecycle Status</SelectItem>
              <SelectItem value="rewards">Highest Rewards</SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode Toggle Buttons */}
          <div className="flex items-center p-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
            <button
              onClick={() => onViewModeChange('timeline')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-500 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Timeline View"
            >
              <TimelineIcon size={14} />
            </button>
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-500 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Grid View"
            >
              <GridViewIcon size={14} />
            </button>
            <button
              onClick={() => onViewModeChange('compact')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'compact'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-500 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Compact View"
            >
              <Menu01Icon size={14} />
            </button>
            <button
              onClick={() => onViewModeChange('calendar')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-500 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Calendar View"
            >
              <Calendar01Icon size={14} />
            </button>
            <button
              onClick={() => onViewModeChange('map')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-500 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Map Tracking View"
            >
              <Location01Icon size={14} />
            </button>
          </div>

          <Button
            onClick={onRefresh}
            variant="outline"
            size="sm"
            className="h-8 px-2.5 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-mono cursor-pointer"
          >
            <RefreshIcon size={14} />
          </Button>
        </div>
      </div>

      {/* Active Filter Badges */}
      {(filters.status || filters.categoryId) && (
        <div className="flex items-center flex-wrap gap-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs font-mono">
          <span className="text-[10px] text-zinc-400 uppercase">Active Filters:</span>
          {filters.status && (
            <Badge variant="outline" className="bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[10px]">
              Status: {filters.status}
              <button onClick={() => onRemoveFilter('status')} className="ml-1 hover:text-red-500">
                <Cancel01Icon size={10} />
              </button>
            </Badge>
          )}
          {filters.categoryId && (
            <Badge variant="outline" className="bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400 text-[10px]">
              Category ID: {filters.categoryId}
              <button onClick={() => onRemoveFilter('categoryId')} className="ml-1 hover:text-red-500">
                <Cancel01Icon size={10} />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};
