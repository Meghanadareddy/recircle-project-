import React from 'react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { FilterIcon, RefreshIcon } from 'hugeicons-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';

interface PickupFilterSidebarProps {
  status: string;
  onStatusChange: (st: string) => void;
  onReset: () => void;
}

export const PickupFilterSidebar: React.FC<PickupFilterSidebarProps> = ({
  status,
  onStatusChange,
  onReset,
}) => {
  return (
    <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <FilterIcon size={16} className="text-emerald-500" />
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
            Filter Logistics
          </h3>
        </div>
        <Button
          onClick={onReset}
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-[10px] text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          <RefreshIcon size={12} className="mr-1" /> Reset
        </Button>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] text-zinc-400 uppercase font-bold">Pickup Status</label>
        <Select value={status} onValueChange={(val) => onStatusChange(val || 'all')}>
          <SelectTrigger className="h-9 text-xs font-mono border-zinc-200 dark:border-zinc-800">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent font-mono text-xs>
            <SelectItem value="all">All Pickup Statuses</SelectItem>
            <SelectItem value="PENDING">Pending Review</SelectItem>
            <SelectItem value="ACCEPTED">Accepted & Scheduled</SelectItem>
            <SelectItem value="IN_TRANSIT">En Route / In Transit</SelectItem>
            <SelectItem value="COMPLETED">Completed & Settled</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </Card>
  );
};
