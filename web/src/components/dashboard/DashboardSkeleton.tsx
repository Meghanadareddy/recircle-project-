import React from 'react';
import { CardSkeleton } from '../ui/skeleton';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="h-36 w-full bg-zinc-200 dark:bg-zinc-800 rounded-md" />

      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>

      {/* Analytics Section Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-72 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        <div className="h-72 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
      </div>

      {/* Live Map & Pickup Table Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-72 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
        <div className="h-72 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
      </div>
    </div>
  );
};

export const DashboardError: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = 'Failed to fetch telemetry data from server.',
  onRetry,
}) => {
  return (
    <div className="p-8 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 text-center space-y-3">
      <h3 className="text-base font-bold text-red-600 dark:text-red-400">
        Dashboard Telemetry Offline
      </h3>
      <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 text-xs font-bold rounded-md bg-red-600 hover:bg-red-500 text-white shadow-xs cursor-pointer"
        >
          Retry Connection
        </button>
      )}
    </div>
  );
};
