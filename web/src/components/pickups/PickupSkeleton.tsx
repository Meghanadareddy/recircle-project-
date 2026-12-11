import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const PickupSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Hero Header Skeleton */}
      <div className="space-y-3 pb-4">
        <Skeleton className="h-4 w-32 rounded-md" />
        <Skeleton className="h-9 w-3/4 sm:w-1/2 rounded-md" />
        <Skeleton className="h-4 w-full sm:w-2/3 rounded-md" />
      </div>

      {/* Analytics Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 space-y-2">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-8 w-16 rounded-md" />
          </Card>
        ))}
      </div>

      {/* Toolbar & Search Skeleton */}
      <Skeleton className="h-12 w-full rounded-md" />
      <Skeleton className="h-12 w-full rounded-md" />

      {/* Cards List Skeleton */}
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-6 h-64 space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-40 rounded-md" />
              <Skeleton className="h-6 w-24 rounded-md" />
            </div>
            <Skeleton className="h-16 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
          </Card>
        ))}
      </div>
    </div>
  );
};
