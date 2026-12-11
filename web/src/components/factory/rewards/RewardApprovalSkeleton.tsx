import React from 'react';
import { Skeleton } from '../../ui/skeleton';
import { Card } from '../../ui/card';

export const RewardApprovalSkeleton: React.FC = () => {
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

      {/* Content Grid Skeleton */}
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
