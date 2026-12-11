import React from 'react';
import { DashboardCircleIcon, UserIcon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { Button } from '../../ui/button';

export type PickupViewMode = 'grid' | 'table' | 'kanban';

interface PickupToolbarProps {
  viewMode: PickupViewMode;
  onViewChange: (mode: PickupViewMode) => void;
  count: number;
}

export const PickupToolbar: React.FC<PickupToolbarProps> = ({
  viewMode,
  onViewChange,
  count,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs border-b border-zinc-200 dark:border-zinc-800 pb-3">
      <div className="text-zinc-500 font-bold">
        Total Logistics Operations Stream: <span className="text-emerald-500 font-black">{count}</span> Active Tickets
      </div>

      <div className="flex items-center space-x-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 rounded border border-zinc-200 dark:border-zinc-800">
        <Button
          onClick={() => onViewChange('grid')}
          variant={viewMode === 'grid' ? 'default' : 'ghost'}
          size="sm"
          className={`h-7 px-2.5 text-[11px] font-bold cursor-pointer ${
            viewMode === 'grid' ? 'bg-emerald-600 text-white' : 'text-zinc-400'
          }`}
        >
          <DashboardCircleIcon size={14} className="mr-1" /> Grid
        </Button>

        <Button
          onClick={() => onViewChange('table')}
          variant={viewMode === 'table' ? 'default' : 'ghost'}
          size="sm"
          className={`h-7 px-2.5 text-[11px] font-bold cursor-pointer ${
            viewMode === 'table' ? 'bg-emerald-600 text-white' : 'text-zinc-400'
          }`}
        >
          <UserIcon size={14} className="mr-1" /> Table
        </Button>

        <Button
          onClick={() => onViewChange('kanban')}
          variant={viewMode === 'kanban' ? 'default' : 'ghost'}
          size="sm"
          className={`h-7 px-2.5 text-[11px] font-bold cursor-pointer ${
            viewMode === 'kanban' ? 'bg-emerald-600 text-white' : 'text-zinc-400'
          }`}
        >
          <CheckmarkCircle02Icon size={14} className="mr-1" /> Kanban
        </Button>
      </div>
    </div>
  );
};
