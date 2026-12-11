import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Card } from '../ui/card';

export const ChatSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse font-mono max-w-4xl mx-auto">
      {/* Header Skeleton */}
      <Card className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-40 rounded-md" />
            <Skeleton className="h-3 w-24 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-8 w-20 rounded-md" />
      </Card>

      {/* Message List Skeleton */}
      <div className="space-y-4 pt-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`flex items-end space-x-2 ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
            {i % 2 !== 0 && <Skeleton className="h-8 w-8 rounded-full shrink-0" />}
            <Skeleton className={`h-16 rounded-2xl ${i % 2 === 0 ? 'w-64 bg-emerald-500/10' : 'w-72'}`} />
          </div>
        ))}
      </div>

      {/* Composer Skeleton */}
      <Card className="p-3 h-20">
        <Skeleton className="h-full w-full rounded-md" />
      </Card>
    </div>
  );
};
