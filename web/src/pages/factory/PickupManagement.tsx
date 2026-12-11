import React, { useState } from 'react';
import { useInfinitePickups } from '../../hooks/usePickup';
import { PickupOperationsHero } from '../../components/factory/pickups/PickupOperationsHero';
import { PickupSearch } from '../../components/factory/pickups/PickupSearch';
import { PickupFilterSidebar } from '../../components/factory/pickups/PickupFilterSidebar';
import { PickupToolbar } from '../../components/factory/pickups/PickupToolbar';
import type { PickupViewMode } from '../../components/factory/pickups/PickupToolbar';
import { PickupGrid } from '../../components/factory/pickups/PickupGrid';
import { PickupSkeleton } from '../../components/factory/pickups/PickupSkeleton';
import { PickupErrorState } from '../../components/factory/pickups/PickupErrorState';
import { PickupEmptyState } from '../../components/factory/pickups/PickupEmptyState';

export const PickupManagement: React.FC = () => {
  const { data, isLoading, isError, refetch } = useInfinitePickups();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<PickupViewMode>('grid');

  const allPickups = data?.pages.flatMap((page) => page.items) || [];

  const filteredPickups = allPickups.filter((item: any) => {
    const rawSt = (item.status || '').toLowerCase();
    if (statusFilter !== 'all') {
      if (statusFilter === 'PENDING') {
        if (rawSt !== 'pending' && rawSt !== 'requested') return false;
      } else if (statusFilter === 'ACCEPTED') {
        if (!['accepted', 'scheduled', 'driver_assigned'].includes(rawSt)) return false;
      } else if (statusFilter === 'IN_TRANSIT') {
        if (!['in_transit', 'arrived', 'collected', 'waste_collected', 'processing'].includes(rawSt)) return false;
      } else if (statusFilter === 'COMPLETED') {
        if (rawSt !== 'completed') return false;
      } else {
        if (rawSt !== statusFilter.toLowerCase()) return false;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const name = (item.user?.name || '').toLowerCase();
      const id = String(item.id || '');
      const addr = (item.address || '').toLowerCase();
      return name.includes(q) || id.includes(q) || addr.includes(q);
    }
    return true;
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
  };

  if (isLoading) {
    return <PickupSkeleton />;
  }

  if (isError) {
    return (
      <PickupErrorState
        title="Unable to connect to pickup dispatch stream"
        message="A network or server error occurred while retrieving factory logistics."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Hero Pickup Banner */}
      <PickupOperationsHero totalPickups={filteredPickups.length} />

      {/* 2. Global Search Bar */}
      <PickupSearch value={searchQuery} onChange={setSearchQuery} />

      {/* 3. Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filter Sidebar (3 cols on Desktop) */}
        <div className="lg:col-span-3 space-y-4">
          <PickupFilterSidebar
            status={statusFilter}
            onStatusChange={setStatusFilter}
            onReset={handleResetFilters}
          />
        </div>

        {/* Pickup Workspace Stream (9 cols on Desktop) */}
        <div className="lg:col-span-9 space-y-4">
          <PickupToolbar
            viewMode={viewMode}
            onViewChange={setViewMode}
            count={filteredPickups.length}
          />

          {filteredPickups.length === 0 ? (
            <PickupEmptyState onResetFilters={handleResetFilters} />
          ) : (
            <PickupGrid pickups={filteredPickups} viewMode={viewMode} />
          )}
        </div>
      </div>
    </div>
  );
};

export default PickupManagement;
