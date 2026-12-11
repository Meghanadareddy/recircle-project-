import React from 'react';
import { UserIcon, RefreshIcon } from 'hugeicons-react';
import { Button } from '../../ui/button';

interface ManagementEmptyStateProps {
  onResetFilters?: () => void;
}

export const ManagementEmptyState: React.FC<ManagementEmptyStateProps> = ({ onResetFilters }) => {
  return (
    <div className="p-12 rounded-md bg-emerald-500/5 border border-dashed border-emerald-500/30 text-center space-y-4 font-mono my-8">
      <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
        <UserIcon size={28} />
      </div>
      <div className="space-y-1">
        <h4 className="text-base font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
          No Governance Records Found
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed font-sans">
          There are currently no users or factories matching your search query or filter criteria.
        </p>
      </div>
      {onResetFilters && (
        <Button
          onClick={onResetFilters}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono cursor-pointer"
        >
          <RefreshIcon size={14} className="mr-1.5" /> Reset Management Filters
        </Button>
      )}
    </div>
  );
};
