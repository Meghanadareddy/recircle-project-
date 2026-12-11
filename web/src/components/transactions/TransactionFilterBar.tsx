import React from 'react';
import { FilterIcon, RefreshIcon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ExportMenu } from './ExportMenu';

export interface TransactionFilterState {
  type?: string;
  status?: string;
  month?: string;
}

interface TransactionFilterBarProps {
  filters: TransactionFilterState;
  onFilterChange: (filters: TransactionFilterState) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  onReset: () => void;
  onRefresh?: () => void;
  transactions?: object[];
}

export const TransactionFilterBar: React.FC<TransactionFilterBarProps> = ({
  filters,
  onFilterChange,
  sortBy,
  onSortChange,
  onReset,
  onRefresh,
  transactions = [],
}) => {
  return (
    <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs flex items-center justify-between flex-wrap gap-2 font-mono text-xs">
      <div className="flex items-center space-x-2 flex-wrap gap-y-2">
        <div className="flex items-center space-x-1 text-zinc-500 font-bold pr-2 border-r border-zinc-200 dark:border-zinc-800">
          <FilterIcon size={14} />
          <span>FILTERS</span>
        </div>

        {/* Type Selector */}
        <Select
          value={filters.type || 'all'}
          onValueChange={(val) => onFilterChange({ ...filters, type: !val || val === 'all' ? undefined : val })}
        >
          <SelectTrigger className="h-8 text-[11px] w-32 border-zinc-200 dark:border-zinc-800">
            <SelectValue placeholder="Type: All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Type: All</SelectItem>
            <SelectItem value="credit">Reward Credit</SelectItem>
            <SelectItem value="debit">Bank Cashout</SelectItem>
          </SelectContent>
        </Select>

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
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="pending">Pending Escrow</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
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
        {/* Sort Selector */}
        <Select value={sortBy} onValueChange={(val) => onSortChange(val || 'newest')}>
          <SelectTrigger className="h-8 text-[11px] w-36 border-zinc-200 dark:border-zinc-800">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Sort: Newest First</SelectItem>
            <SelectItem value="oldest">Sort: Oldest First</SelectItem>
            <SelectItem value="highest">Sort: Highest Amount</SelectItem>
          </SelectContent>
        </Select>

        <ExportMenu transactions={transactions} />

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
