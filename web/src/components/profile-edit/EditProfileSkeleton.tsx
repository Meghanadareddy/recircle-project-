import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const EditProfileSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse font-mono max-w-4xl mx-auto">
      {/* Header Skeleton */}
      <Card className="p-6 h-40 flex items-center space-x-6">
        <Skeleton className="h-20 w-20 rounded-full shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-6 w-48 rounded-md" />
          <Skeleton className="h-4 w-32 rounded-md" />
        </div>
      </Card>

      {/* Forms Skeleton */}
      <Card className="p-6 space-y-4">
        <Skeleton className="h-5 w-40 rounded-md" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
        <Skeleton className="h-10 w-full rounded-md" />
      </Card>
    </div>
  );
};
