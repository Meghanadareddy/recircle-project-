import React from 'react';
import { Search01Icon, RefreshIcon } from 'hugeicons-react';
import { Button } from '../ui/button';

interface EmptyCategoriesProps {
  onReset: () => void;
}

export const EmptyCategories: React.FC<EmptyCategoriesProps> = ({ onReset }) => {
  return (
    <div className="p-12 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 my-6">
      <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
        <Search01Icon size={32} />
      </div>

      <div className="space-y-1 max-w-sm mx-auto">
        <h3 className="text-base font-bold text-zinc-900 dark:text-white">
          No Waste Categories Found
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          No recyclable material matched your active search query or filter parameters.
        </p>
      </div>

      <Button
        size="sm"
        onClick={onReset}
        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
        leftIcon={<RefreshIcon size={14} />}
      >
        Reset Filters & Search
      </Button>
    </div>
  );
};

export const CategoriesSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-36 w-full bg-zinc-200 dark:bg-zinc-800 rounded-md" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
      </div>
      <div className="h-12 w-full bg-zinc-200 dark:bg-zinc-800 rounded-md" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
      </div>
    </div>
  );
};
