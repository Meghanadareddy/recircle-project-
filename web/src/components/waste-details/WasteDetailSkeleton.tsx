import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const WasteDetailSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="space-y-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center space-x-2">
          <Skeleton className="h-4 w-24 rounded-md" />
          <Skeleton className="h-4 w-4 rounded-md" />
          <Skeleton className="h-4 w-32 rounded-md" />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-72 sm:w-96 rounded-md" />
            <div className="flex items-center space-x-3">
              <Skeleton className="h-5 w-20 rounded-md" />
              <Skeleton className="h-5 w-24 rounded-md" />
              <Skeleton className="h-5 w-36 rounded-md" />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Skeleton className="h-9 w-24 rounded-md" />
            <Skeleton className="h-9 w-28 rounded-md" />
          </div>
        </div>
      </div>

      {/* Status Banner Skeleton */}
      <Skeleton className="h-24 w-full rounded-md" />

      {/* Grid Content Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-4 h-64 flex flex-col justify-between">
              <Skeleton className="h-6 w-32 rounded-md" />
              <Skeleton className="h-36 w-full rounded-md" />
            </Card>
            <Card className="p-4 h-64 space-y-3">
              <Skeleton className="h-6 w-40 rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-3/4 rounded-md" />
              <Skeleton className="h-4 w-5/6 rounded-md" />
            </Card>
          </div>

          <Card className="p-5 h-72">
            <Skeleton className="h-6 w-48 rounded-md mb-4" />
            <Skeleton className="h-48 w-full rounded-md" />
          </Card>

          <Card className="p-5 space-y-4">
            <Skeleton className="h-6 w-56 rounded-md" />
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-md" />
              <Skeleton className="h-16 w-full rounded-md" />
            </div>
          </Card>
        </div>

        {/* Right 4 Cols */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-5 space-y-4">
            <Skeleton className="h-6 w-36 rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-12 w-full rounded-md" />
          </Card>
          <Card className="p-5 space-y-3">
            <Skeleton className="h-6 w-32 rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </Card>
        </div>
      </div>
    </div>
  );
};
