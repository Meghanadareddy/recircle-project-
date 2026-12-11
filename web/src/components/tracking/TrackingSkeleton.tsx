import React from 'react';

export const TrackingSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-16 animate-pulse">
      {/* Hero Skeleton */}
      <div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />

      {/* Map Skeleton */}
      <div className="relative rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800" style={{ height: 'calc(100vh - 200px)', minHeight: '520px' }}>
        <div className="w-full h-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-zinc-200 dark:bg-zinc-800 mx-auto" />
            <div className="h-3 w-32 bg-zinc-200 dark:bg-zinc-800 rounded mx-auto" />
            <div className="h-2 w-48 bg-zinc-200 dark:bg-zinc-800 rounded mx-auto" />
          </div>
        </div>

        {/* Floating panel skeletons */}
        <div className="absolute top-16 left-4 space-y-2">
          <div className="h-14 w-28 bg-zinc-200/80 dark:bg-zinc-800/80 rounded-xl backdrop-blur-md" />
          <div className="h-14 w-28 bg-zinc-200/80 dark:bg-zinc-800/80 rounded-xl backdrop-blur-md" />
          <div className="h-14 w-28 bg-zinc-200/80 dark:bg-zinc-800/80 rounded-xl backdrop-blur-md" />
        </div>

        <div className="absolute bottom-4 left-4 h-56 w-80 bg-zinc-200/80 dark:bg-zinc-800/80 rounded-2xl backdrop-blur-md" />
      </div>

      {/* Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 space-y-4">
          <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
        <div className="lg:col-span-4 space-y-4">
          <div className="h-36 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
      </div>
    </div>
  );
};
