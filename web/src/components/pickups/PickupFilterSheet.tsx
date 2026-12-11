import React from 'react';
import { FilterIcon, RefreshIcon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useCategories } from '../../hooks/useWaste';

export interface PickupFilterState {
  status?: string;
  categoryId?: number;
}

interface PickupFilterSheetProps {
  filters: PickupFilterState;
  onFilterChange: (filters: PickupFilterState) => void;
  onReset: () => void;
}

export const PickupFilterSheet: React.FC<PickupFilterSheetProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const { data: categories = [] } = useCategories();

  const statuses = [
    { label: 'All Statuses', value: undefined },
    { label: 'Pending Approval', value: 'pending' },
    { label: 'Accepted by Hub', value: 'accepted' },
    { label: 'Driver Assigned', value: 'driver_assigned' },
    { label: 'In Transit', value: 'in_transit' },
    { label: 'Waste Collected', value: 'collected' },
    { label: 'Processing at Center', value: 'processing' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-6 font-mono">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <FilterIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Logistics Filters
          </h3>
        </div>
        <Button
          onClick={onReset}
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white text-xs font-mono p-1 h-auto"
        >
          <RefreshIcon size={12} className="mr-1" /> Reset
        </Button>
      </div>

      {/* 1. Status Filter Buttons */}
      <div className="space-y-2">
        <span className="text-[10px] text-zinc-400 uppercase font-bold">Lifecycle Status</span>
        <div className="space-y-1.5">
          {statuses.map((st, idx) => {
            const isSelected = filters.status === st.value;
            return (
              <div
                key={idx}
                onClick={() => onFilterChange({ ...filters, status: st.value })}
                className={`p-2 rounded-md border text-xs flex items-center justify-between cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold'
                    : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <span>{st.label}</span>
                {isSelected && (
                  <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-500 px-1 py-0">
                    <CheckmarkCircle02Icon size={10} className="mr-0.5" /> ACTIVE
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Category Filter */}
      {categories.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <span className="text-[10px] text-zinc-400 uppercase font-bold">Material Category</span>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {categories.map((cat: any) => {
              const isSelected = filters.categoryId === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() =>
                    onFilterChange({
                      ...filters,
                      categoryId: isSelected ? undefined : cat.id,
                    })
                  }
                  className={`p-2 rounded-md border text-xs flex items-center justify-between cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold'
                      : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};
