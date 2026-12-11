import React from 'react';
import { Skeleton } from '../../ui/skeleton';
import { Card } from '../../ui/card';

export const PickupSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse font-mono max-w-7xl mx-auto">
      {/* Hero Skeleton */}
      <Card className="p-6 h-40 flex items-center space-x-6">
        <Skeleton className="h-20 w-20 rounded-md shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-6 w-56 rounded-md" />
          <Skeleton className="h-4 w-40 rounded-md" />
        </div>
      </Card>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="p-5 h-48 space-y-3">
            <Skeleton className="h-4 w-3/4 rounded-md" />
            <Skeleton className="h-4 w-1/2 rounded-md" />
            <Skeleton className="h-8 w-full rounded-md" />
          </Card>
        ))}
      </div>
    </div>
  );
};
