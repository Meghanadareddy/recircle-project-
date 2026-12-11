import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const PickupScheduleSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Hero Banner Skeleton */}
      <Card className="p-6 h-52 flex flex-col justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32 rounded-md" />
          <Skeleton className="h-8 w-64 rounded-md" />
          <Skeleton className="h-4 w-48 rounded-md" />
        </div>
        <div className="flex items-center space-x-3">
          <Skeleton className="h-9 w-32 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
        </div>
      </Card>

      {/* Status Grid Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 space-y-2">
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-8 w-24 rounded-md" />
          </Card>
        ))}
      </div>

      {/* Tracker & Map Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-6 h-80 space-y-4">
            <Skeleton className="h-6 w-40 rounded-md" />
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-12 w-full rounded-md" />
          </Card>
        </div>
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-4 h-80">
            <Skeleton className="h-full w-full rounded-md" />
          </Card>
        </div>
      </div>
    </div>
  );
};
