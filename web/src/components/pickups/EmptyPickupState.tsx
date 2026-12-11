import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DeliveryTruck01Icon, Add01Icon, RefreshIcon } from 'hugeicons-react';
import { Button } from '../ui/button';

interface EmptyPickupStateProps {
  onResetFilters?: () => void;
}

export const EmptyPickupState: React.FC<EmptyPickupStateProps> = ({ onResetFilters }) => {
  const navigate = useNavigate();

  return (
    <div className="p-10 rounded-md bg-zinc-50/50 dark:bg-zinc-900/40 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-5 font-mono">
      <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto ring-8 ring-emerald-500/5">
        <DeliveryTruck01Icon size={32} />
      </div>
      <div className="space-y-2 max-w-md mx-auto">
        <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight">
          No Pickup Requests Found
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          You haven't submitted any waste recycling requests yet or no records match your applied filter parameters. Start your sustainability journey by creating your first waste listing.
        </p>
      </div>

      <div className="flex items-center justify-center space-x-3 flex-wrap">
        {onResetFilters && (
          <Button
            onClick={onResetFilters}
            variant="outline"
            size="sm"
            className="border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold font-mono cursor-pointer"
          >
            <RefreshIcon size={14} className="mr-1.5" /> Reset Filters
          </Button>
        )}

        <Button
          onClick={() => navigate('/upload')}
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono shadow-xs cursor-pointer"
        >
          <Add01Icon size={14} className="mr-1.5" /> Create Waste Listing
        </Button>
      </div>
    </div>
  );
};
