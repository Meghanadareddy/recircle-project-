import React, { useState } from 'react';
import { useInfinitePickups } from '../../hooks/usePickup';
import { PickupHero } from '../../components/pickups/PickupHero';
import { PickupAnalytics } from '../../components/pickups/PickupAnalytics';
import { PickupSearch } from '../../components/pickups/PickupSearch';
import { PickupFilterSheet } from '../../components/pickups/PickupFilterSheet';
import type { PickupFilterState } from '../../components/pickups/PickupFilterSheet';
import { PickupToolbar } from '../../components/pickups/PickupToolbar';
import type { PickupViewMode } from '../../components/pickups/PickupToolbar';
import { PickupTimelineView } from '../../components/pickups/PickupTimelineView';
import { PickupGridView } from '../../components/pickups/PickupGridView';
import { PickupCompactView } from '../../components/pickups/PickupCompactView';
import { PickupCalendarView } from '../../components/pickups/PickupCalendarView';
import { PickupMapView } from '../../components/pickups/PickupMapView';
import { PickupSkeleton } from '../../components/pickups/PickupSkeleton';
import { PickupErrorState } from '../../components/pickups/PickupErrorState';
import { Button } from '../../components/ui/button';
import { toast } from 'react-hot-toast';

export const RequestStatus: React.FC = () => {
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<PickupFilterState>({});
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<PickupViewMode>('timeline');

  // Live Infinite Query from backend API
  const queryParams = {
    search: searchQuery.trim() || undefined,
    status: filters.status,
    category: filters.categoryId,
    sort: sortBy,
  };

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfinitePickups(queryParams);

  // Flatten items from all loaded pages
  const pickups = data?.pages.flatMap((page) => page.items) || [];
  const totalCount = data?.pages[0]?.total || pickups.length;

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilters({});
    setSortBy('newest');
    toast.success('Filters reset to default');
  };

  const handleRemoveFilterTag = (key: keyof PickupFilterState) => {
    setFilters({ ...filters, [key]: undefined });
  };

  if (isLoading) {
    return <PickupSkeleton />;
  }

  if (isError) {
    return (
      <PickupErrorState
        title="Failed to load pickup requests"
        message="An error occurred while connecting to the pickup operations server."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Hero Header */}
      <PickupHero totalPickups={totalCount} />

      {/* 2. Executive Analytics Dashboard */}
      <PickupAnalytics pickups={pickups} />

      {/* 3. Command-Style Search Bar */}
      <PickupSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* 4. Main Results & Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Filter Sidebar (3 cols on Desktop) */}
        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-20">
            <PickupFilterSheet
              filters={filters}
              onFilterChange={setFilters}
              onReset={handleResetFilters}
            />
          </div>
        </div>

        {/* Right Results & Timeline Workspace (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          {/* Toolbar (Counter, Sort, View Modes, Refresh) */}
          <PickupToolbar
            totalResults={totalCount}
            filters={filters}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onRemoveFilter={handleRemoveFilterTag}
            onRefresh={refetch}
          />

          {/* View Mode Switching */}
          {viewMode === 'grid' && (
            <PickupGridView pickups={pickups} onResetFilters={handleResetFilters} />
          )}

          {viewMode === 'compact' && (
            <PickupCompactView pickups={pickups} onResetFilters={handleResetFilters} />
          )}

          {viewMode === 'calendar' && (
            <PickupCalendarView pickups={pickups} />
          )}

          {viewMode === 'map' && (
            <PickupMapView pickups={pickups} />
          )}

          {viewMode === 'timeline' && (
            <PickupTimelineView pickups={pickups} onResetFilters={handleResetFilters} />
          )}

          {/* Infinite Scroll / Load More Trigger */}
          {hasNextPage && (
            <div className="text-center pt-4">
              <Button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                variant="outline"
                className="font-mono text-xs border-zinc-200 dark:border-zinc-800"
              >
                {isFetchingNextPage ? 'Loading More Pickups...' : 'Load More Operations Records'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestStatus;
