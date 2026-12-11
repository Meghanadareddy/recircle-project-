import React from 'react';
import { FilterIcon, RefreshIcon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

export interface NotificationFilterState {
  status?: string;
  category?: string;
}

interface NotificationFilterBarProps {
  filters: NotificationFilterState;
  onFilterChange: (filters: NotificationFilterState) => void;
  onReset: () => void;
  onRefresh?: () => void;
  onMarkAllRead?: () => void;
  unreadCount?: number;
}

export const NotificationFilterBar: React.FC<NotificationFilterBarProps> = ({
  filters,
  onFilterChange,
  onReset,
  onRefresh,
  onMarkAllRead,
  unreadCount = 0,
}) => {
  return (
    <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs flex items-center justify-between flex-wrap gap-2 font-mono text-xs">
      <div className="flex items-center space-x-2 flex-wrap gap-y-2">
        <div className="flex items-center space-x-1 text-zinc-500 font-bold pr-2 border-r border-zinc-200 dark:border-zinc-800">
          <FilterIcon size={14} />
          <span>FILTERS</span>
        </div>

        {/* Status Selector */}
        <Select
          value={filters.status || 'all'}
          onValueChange={(val) => onFilterChange({ ...filters, status: !val || val === 'all' ? undefined : val })}
        >
          <SelectTrigger className="h-8 text-[11px] w-32 border-zinc-200 dark:border-zinc-800">
            <SelectValue placeholder="Status: All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Status: All</SelectItem>
            <SelectItem value="unread">Unread Only</SelectItem>
            <SelectItem value="read">Read Only</SelectItem>
          </SelectContent>
        </Select>

        {/* Category Selector */}
        <Select
          value={filters.category || 'all'}
          onValueChange={(val) => onFilterChange({ ...filters, category: !val || val === 'all' ? undefined : val })}
        >
          <SelectTrigger className="h-8 text-[11px] w-36 border-zinc-200 dark:border-zinc-800">
            <SelectValue placeholder="Category: All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Category: All</SelectItem>
            <SelectItem value="pickup">Pickup Operations</SelectItem>
            <SelectItem value="reward">Rewards & Points</SelectItem>
            <SelectItem value="system">System & Security</SelectItem>
          </SelectContent>
        </Select>

        <Button
          onClick={onReset}
          variant="ghost"
          size="sm"
          className="h-8 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          Reset Filters
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        {unreadCount > 0 && onMarkAllRead && (
          <Button
            onClick={onMarkAllRead}
            variant="outline"
            size="sm"
            className="h-8 text-[11px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold"
          >
            <CheckmarkCircle02Icon size={12} className="mr-1" /> Mark All Read
          </Button>
        )}

        {onRefresh && (
          <Button
            onClick={onRefresh}
            variant="outline"
            size="sm"
            className="h-8 text-[11px] border-zinc-200 dark:border-zinc-800"
          >
            <RefreshIcon size={12} />
          </Button>
        )}
      </div>
    </div>
  );
};
