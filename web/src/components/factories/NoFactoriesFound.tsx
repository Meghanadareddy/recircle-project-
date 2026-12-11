import React from 'react';
import { FactoryIcon, RefreshIcon, Compass01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';

interface NoFactoriesFoundProps {
  onResetFilters?: () => void;
  onExpandRadius?: () => void;
}

export const NoFactoriesFound: React.FC<NoFactoriesFoundProps> = ({
  onResetFilters,
  onExpandRadius,
}) => {
  return (
    <div className="p-6 sm:p-10 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/40 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-5 my-2">
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto ring-8 ring-emerald-500/5">
        <FactoryIcon size={28} className="sm:hidden" />
        <FactoryIcon size={32} className="hidden sm:block" />
      </div>
      <div className="space-y-2 max-w-md mx-auto px-2">
        <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white tracking-tight">
          No Recycling Factories Found
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          No certified recycling processing facilities match your current search query or applied filters. Try adjusting your category criteria or expanding your location search radius.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 w-full max-w-xs sm:max-w-none mx-auto pt-1">
        {onResetFilters && (
          <Button
            onClick={onResetFilters}
            variant="outline"
            size="sm"
            className="w-full sm:w-auto border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold font-mono cursor-pointer h-9 px-4"
          >
            <RefreshIcon size={14} className="mr-1.5 shrink-0" /> Reset All Filters
          </Button>
        )}

        {onExpandRadius && (
          <Button
            onClick={onExpandRadius}
            size="sm"
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono shadow-xs cursor-pointer h-9 px-4"
          >
            <Compass01Icon size={14} className="mr-1.5 shrink-0" /> Expand Search Radius (50km)
          </Button>
        )}
      </div>
    </div>
  );
};
