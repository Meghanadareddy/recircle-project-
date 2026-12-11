import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const ProfileSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse font-mono">
      {/* Hero Skeleton */}
      <Card className="p-6 h-52 flex items-center space-x-6">
        <Skeleton className="h-24 w-24 rounded-full shrink-0" />
        <div className="space-y-3 flex-1">
          <Skeleton className="h-6 w-48 rounded-md" />
          <Skeleton className="h-4 w-32 rounded-md" />
          <Skeleton className="h-3 w-64 rounded-md" />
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

      {/* Content Panels Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 h-64">
          <Skeleton className="h-full w-full rounded-md" />
        </Card>
        <Card className="p-6 h-64">
          <Skeleton className="h-full w-full rounded-md" />
        </Card>
      </div>
    </div>
  );
};
