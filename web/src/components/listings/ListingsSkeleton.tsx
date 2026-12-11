import React from 'react';

export const ListingsSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 my-6">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div
          key={n}
          className="h-56 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-4 animate-pulse"
        >
          <div className="flex justify-between items-center">
            <div className="w-24 h-5 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
            <div className="w-16 h-4 bg-zinc-200 dark:bg-zinc-800 rounded" />
          </div>
          <div className="flex gap-3">
            <div className="w-16 h-16 bg-zinc-200 dark:bg-zinc-800 rounded-lg shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="w-3/4 h-4 bg-zinc-200 dark:bg-zinc-800 rounded" />
              <div className="w-1/2 h-3 bg-zinc-200 dark:bg-zinc-800 rounded" />
              <div className="w-1/3 h-4 bg-zinc-200 dark:bg-zinc-800 rounded" />
            </div>
          </div>
          <div className="w-full h-8 bg-zinc-100 dark:bg-zinc-800/60 rounded-lg" />
        </div>
      ))}
    </div>
  );
};
