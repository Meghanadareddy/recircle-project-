import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const FactoriesSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Search Hero Skeleton */}
      <div className="space-y-3 pb-4">
        <Skeleton className="h-4 w-32 rounded-md" />
        <Skeleton className="h-9 w-3/4 sm:w-1/2 rounded-md" />
        <Skeleton className="h-4 w-full sm:w-2/3 rounded-md" />
        <Skeleton className="h-12 w-full rounded-md mt-4" />
      </div>

      {/* Analytics Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 space-y-2">
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-8 w-16 rounded-md" />
          </Card>
        ))}
      </div>

      {/* Toolbar & Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filter Sidebar (3 cols) */}
        <div className="hidden lg:block lg:col-span-3">
          <Card className="p-5 space-y-4 h-[600px]">
            <Skeleton className="h-6 w-32 rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
            <Skeleton className="h-32 w-full rounded-md" />
          </Card>
        </div>

        {/* Results Grid & Map (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          <Skeleton className="h-12 w-full rounded-md" />
          <Skeleton className="h-64 w-full rounded-md" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="p-4 h-72 space-y-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <Skeleton className="h-5 w-3/4 rounded-md" />
                <Skeleton className="h-4 w-1/2 rounded-md" />
                <Skeleton className="h-20 w-full rounded-md" />
                <Skeleton className="h-9 w-full rounded-md" />
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
