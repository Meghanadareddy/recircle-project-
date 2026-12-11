import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const RewardsSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Hero Skeleton */}
      <Card className="p-6 h-52 flex flex-col justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32 rounded-md" />
          <Skeleton className="h-8 w-64 rounded-md" />
        </div>
        <div className="flex items-center space-x-3">
          <Skeleton className="h-9 w-32 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
        </div>
      </Card>

      {/* KPI Grid Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 space-y-2">
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-8 w-24 rounded-md" />
          </Card>
        ))}
      </div>

      {/* Wallet & Tier Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <Card className="p-6 h-64 space-y-3">
            <Skeleton className="h-6 w-40 rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </Card>
        </div>
        <div className="lg:col-span-6">
          <Card className="p-6 h-64 space-y-3">
            <Skeleton className="h-6 w-40 rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </Card>
        </div>
      </div>
    </div>
  );
};
