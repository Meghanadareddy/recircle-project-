import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const NotificationSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse font-mono">
      {/* Hero Skeleton */}
      <Card className="p-6 h-44 flex flex-col justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32 rounded-md" />
          <Skeleton className="h-8 w-64 rounded-md" />
        </div>
        <div className="flex items-center space-x-3">
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
      </Card>

      {/* Stats Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 space-y-2">
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-8 w-24 rounded-md" />
          </Card>
        ))}
      </div>

      {/* List Skeleton */}
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-20 w-full rounded-md" />
        ))}
      </div>
    </div>
  );
};
