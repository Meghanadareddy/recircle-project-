import React from 'react';
import { DashboardCircleIcon, UserIcon, Location01Icon } from 'hugeicons-react';
import { Button } from '../../ui/button';

export type MarketplaceViewMode = 'grid' | 'list' | 'map';

interface MarketplaceToolbarProps {
  viewMode: MarketplaceViewMode;
  onViewChange: (mode: MarketplaceViewMode) => void;
  count: number;
}

export const MarketplaceToolbar: React.FC<MarketplaceToolbarProps> = ({
  viewMode,
  onViewChange,
  count,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs border-b border-zinc-200 dark:border-zinc-800 pb-3">
      <div className="text-zinc-500 font-bold">
        Showing <span className="text-emerald-500 font-black">{count}</span> Available Procurement Listings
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
          onClick={() => onViewChange('list')}
          variant={viewMode === 'list' ? 'default' : 'ghost'}
          size="sm"
          className={`h-7 px-2.5 text-[11px] font-bold cursor-pointer ${
            viewMode === 'list' ? 'bg-emerald-600 text-white' : 'text-zinc-400'
          }`}
        >
          <UserIcon size={14} className="mr-1" /> List
        </Button>

        <Button
          onClick={() => onViewChange('map')}
          variant={viewMode === 'map' ? 'default' : 'ghost'}
          size="sm"
          className={`h-7 px-2.5 text-[11px] font-bold cursor-pointer ${
            viewMode === 'map' ? 'bg-emerald-600 text-white' : 'text-zinc-400'
          }`}
        >
          <Location01Icon size={14} className="mr-1" /> GIS Map
        </Button>
      </div>
    </div>
  );
};
