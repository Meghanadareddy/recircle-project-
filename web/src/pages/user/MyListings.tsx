import React, { useState, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { AlertCircleIcon } from 'hugeicons-react';

import { useInfiniteMyWasteListings, useCancelWasteListing } from '../../hooks/useWaste';
import { exportListingsToCsv } from '../../lib/exportUtils';
import { ListingsHeader } from '../../components/listings/ListingsHeader';
import { ListingsOverview } from '../../components/listings/ListingsOverview';
import { ListingsToolbar } from '../../components/listings/ListingsToolbar';
import type { ViewMode } from '../../components/listings/ListingsToolbar';
import { AdvancedFiltersSheet } from '../../components/listings/AdvancedFiltersSheet';
import type { FilterOptions } from '../../components/listings/AdvancedFiltersSheet';
import { ListingCard } from '../../components/listings/ListingCard';
import { ListingCompactCard } from '../../components/listings/ListingCompactCard';
import { ListingTable } from '../../components/listings/ListingTable';
import { ListingTimeline } from '../../components/listings/ListingTimeline';
import { ListingDetailsSheet } from '../../components/listings/ListingDetailsSheet';
import { BulkActionToolbar } from '../../components/listings/BulkActionToolbar';
import { EmptyListings } from '../../components/listings/EmptyListings';
import { ListingsSkeleton } from '../../components/listings/ListingsSkeleton';
import { ListingsError } from '../../components/listings/ListingsError';
import { InfiniteLoader } from '../../components/listings/InfiniteLoader';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';

const DEFAULT_FILTERS: FilterOptions = {
  statuses: [],
  categoryId: null,
  minWeight: 0,
  maxWeight: 1000,
  dateFrom: '',
  dateTo: '',
};

export const MyListings: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('executive');

  const [isFiltersSheetOpen, setIsFiltersSheetOpen] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState<FilterOptions>(DEFAULT_FILTERS);

  const [selectedListing, setSelectedListing] = useState<any | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Cancellation confirmation dialog states
  const [listingToCancel, setListingToCancel] = useState<number | null>(null);
  const [isBulkCancelOpen, setIsBulkCancelOpen] = useState(false);

  const cancelMutation = useCancelWasteListing();

  // Query API parameters
  const queryParams = useMemo(() => {
    return {
      search: searchQuery || undefined,
      status: selectedStatus || (advancedFilters.statuses.length ? advancedFilters.statuses.join(',') : undefined),
      category_id: advancedFilters.categoryId || undefined,
      sort: sortBy,
    };
  }, [searchQuery, selectedStatus, advancedFilters, sortBy]);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteMyWasteListings(queryParams);

  // Flatten infinite query pages into a single listing array
  const allListings = useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap((page) => page.items || []);
  }, [data]);

  // Apply Comprehensive Filtering & Sorting across all active filters
  const filteredListings = useMemo(() => {
    let result = [...allListings];

    // 1. Search Query Filter (Title, Category, Address, Ref ID)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item: any) => {
        const titleMatch = item.title?.toLowerCase().includes(q);
        const catName = item.category_name || item.category?.name || '';
        const catMatch = catName.toLowerCase().includes(q);
        const addrMatch = item.pickup_address?.toLowerCase().includes(q) || item.pickup_city?.toLowerCase().includes(q);
        const refId = `#lst-${(item.id || 0).toString().padStart(5, '0')}`;
        const refMatch = refId.includes(q);
        return titleMatch || catMatch || addrMatch || refMatch;
      });
    }

    // 2. Status Tab Filter
    if (selectedStatus) {
      const tab = selectedStatus.toLowerCase();
      result = result.filter((item: any) => {
        const itemStatus = item.status?.toLowerCase() || '';
        if (tab === 'created' || tab === 'draft') {
          return itemStatus === 'created' || itemStatus === 'draft';
        }
        if (tab === 'pending' || tab === 'requested') {
          return itemStatus === 'pending' || itemStatus === 'requested';
        }
        return itemStatus === tab;
      });
    }

    // 3. Advanced Sheet Multi-Status Filter
    if (advancedFilters.statuses.length > 0) {
      result = result.filter((item: any) => {
        const itemStatus = item.status?.toLowerCase() || '';
        return advancedFilters.statuses.some((s) => {
          const filterStatus = s.toLowerCase();
          if (filterStatus === 'created' || filterStatus === 'draft') {
            return itemStatus === 'created' || itemStatus === 'draft';
          }
          if (filterStatus === 'pending' || filterStatus === 'requested') {
            return itemStatus === 'pending' || itemStatus === 'requested';
          }
          return filterStatus === itemStatus;
        });
      });
    }

    // 4. Category Filter
    if (advancedFilters.categoryId) {
      result = result.filter(
        (item: any) => item.category_id === advancedFilters.categoryId || item.category?.id === advancedFilters.categoryId
      );
    }

    // 5. Min / Max Weight Slider Filter
    if (advancedFilters.minWeight > 0 || advancedFilters.maxWeight < 1000) {
      result = result.filter((item: any) => {
        const w = Number(item.quantity_kg || item.weight || 0);
        return w >= advancedFilters.minWeight && w <= advancedFilters.maxWeight;
      });
    }

    // 6. Date Range Filter
    if (advancedFilters.dateFrom) {
      const fromTime = new Date(advancedFilters.dateFrom).getTime();
      result = result.filter((item: any) => {
        const d = new Date(item.created_at || item.preferred_pickup_date).getTime();
        return !isNaN(d) && d >= fromTime;
      });
    }
    if (advancedFilters.dateTo) {
      const toDate = new Date(advancedFilters.dateTo);
      toDate.setHours(23, 59, 59, 999);
      const toTime = toDate.getTime();
      result = result.filter((item: any) => {
        const d = new Date(item.created_at || item.preferred_pickup_date).getTime();
        return !isNaN(d) && d <= toTime;
      });
    }

    // 7. Sort Options
    result.sort((a: any, b: any) => {
      if (sortBy === 'newest') {
        return (b.id || 0) - (a.id || 0);
      }
      if (sortBy === 'oldest') {
        return (a.id || 0) - (b.id || 0);
      }
      if (sortBy === 'highest_rewards') {
        const rateA = a.category?.reward_rate_per_kg || a.category?.reward_rate || 100;
        const rateB = b.category?.reward_rate_per_kg || b.category?.reward_rate || 100;
        const ptsA = Number(a.quantity_kg || 0) * rateA;
        const ptsB = Number(b.quantity_kg || 0) * rateB;
        return ptsB - ptsA;
      }
      if (sortBy === 'weight') {
        return Number(b.quantity_kg || 0) - Number(a.quantity_kg || 0);
      }
      return 0;
    });

    return result;
  }, [allListings, searchQuery, selectedStatus, advancedFilters, sortBy]);

  // Count active filter count for badge
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (advancedFilters.statuses.length) count++;
    if (advancedFilters.categoryId) count++;
    if (advancedFilters.minWeight > 0 || advancedFilters.maxWeight < 1000) count++;
    if (advancedFilters.dateFrom || advancedFilters.dateTo) count++;
    return count;
  }, [advancedFilters]);

  // Trigger single listing cancellation dialog
  const handleCancelListing = (id: number) => {
    setListingToCancel(id);
  };

  // Perform single listing cancellation upon confirmation
  const confirmCancelListing = async () => {
    if (!listingToCancel) return;
    try {
      await cancelMutation.mutateAsync(listingToCancel);
      toast.success('Waste listing cancelled successfully.');
      if (selectedListing?.id === listingToCancel) {
        setSelectedListing(null);
      }
      refetch();
    } catch (err: any) {
      toast.error(err.message || 'Failed to cancel listing.');
    } finally {
      setListingToCancel(null);
    }
  };

  // Bulk Selection Handlers
  const handleToggleSelect = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredListings.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredListings.map((l: any) => l.id));
    }
  };

  const handleBulkExport = (exportAllWhenEmpty = false) => {
    const selectedListings = filteredListings.filter((l: { id: number }) =>
      selectedIds.includes(l.id)
    );
    const rowsToExport =
      selectedListings.length > 0
        ? selectedListings
        : exportAllWhenEmpty
          ? filteredListings
          : [];

    if (rowsToExport.length === 0) {
      toast.error('No listings available to export.');
      return;
    }

    exportListingsToCsv(rowsToExport);
    toast.success(`Exported ${rowsToExport.length} listing${rowsToExport.length > 1 ? 's' : ''} to CSV.`);
  };

  const handleBulkCancel = () => {
    if (selectedIds.length === 0) return;
    setIsBulkCancelOpen(true);
  };

  const confirmBulkCancel = async () => {
    for (const id of selectedIds) {
      try {
        await cancelMutation.mutateAsync(id);
      } catch (err) {
        console.warn('Bulk cancel error:', err);
      }
    }
    toast.success(`Cancelled ${selectedIds.length} listings.`);
    setSelectedIds([]);
    setIsBulkCancelOpen(false);
    refetch();
  };

  return (
    <div className="min-h-screen bg-zinc-50/50 dark:bg-zinc-950 p-4 md:p-8 space-y-6">
      {/* Header */}
      <ListingsHeader
        onRefresh={() => refetch()}
        onExport={() => handleBulkExport(true)}
        isRefreshing={isRefetching}
      />

      {/* KPI Overview Cards */}
      <ListingsOverview listings={allListings} />

      {/* Sticky Toolbar */}
      <ListingsToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenFiltersSheet={() => setIsFiltersSheetOpen(true)}
        activeFilterCount={activeFilterCount}
      />

      {/* Loading state */}
      {isLoading && <ListingsSkeleton />}

      {/* Error state */}
      {isError && <ListingsError onRetry={() => refetch()} />}

      {/* Empty state */}
      {!isLoading && !isError && filteredListings.length === 0 && <EmptyListings />}

      {/* View Mode Grid/Table/Timeline Rendering */}
      {!isLoading && !isError && filteredListings.length > 0 && (
        <>
          {viewMode === 'executive' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onSelect={setSelectedListing}
                  onCancel={handleCancelListing}
                />
              ))}
            </div>
          )}

          {viewMode === 'compact' && (
            <div className="space-y-2">
              {filteredListings.map((listing) => (
                <ListingCompactCard
                  key={listing.id}
                  listing={listing}
                  onSelect={setSelectedListing}
                />
              ))}
            </div>
          )}

          {viewMode === 'table' && (
            <ListingTable
              listings={filteredListings}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAll={handleToggleSelectAll}
              onSelectListing={setSelectedListing}
              onCancelListing={handleCancelListing}
            />
          )}

          {viewMode === 'timeline' && (
            <ListingTimeline
              listings={filteredListings}
              onSelectListing={setSelectedListing}
            />
          )}

          {/* Server-Side Infinite Scroll Loader */}
          <InfiniteLoader
            hasNextPage={!!hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onFetchNextPage={fetchNextPage}
          />
        </>
      )}

      {/* Advanced Filters Sheet Drawer */}
      <AdvancedFiltersSheet
        isOpen={isFiltersSheetOpen}
        onClose={() => setIsFiltersSheetOpen(false)}
        filters={advancedFilters}
        onApplyFilters={setAdvancedFilters}
        onResetFilters={() => setAdvancedFilters(DEFAULT_FILTERS)}
      />

      {/* Interactive Listing Details Drawer */}
      <ListingDetailsSheet
        isOpen={!!selectedListing}
        onClose={() => setSelectedListing(null)}
        listing={selectedListing}
        onCancelListing={handleCancelListing}
      />

      {/* Floating Bulk Operations Toolbar */}
      <BulkActionToolbar
        selectedCount={selectedIds.length}
        onClearSelection={() => setSelectedIds([])}
        onBulkExport={() => handleBulkExport(false)}
        onBulkCancel={handleBulkCancel}
      />

      {/* Single Listing Cancellation Confirmation Alert Dialog */}
      <AlertDialog open={listingToCancel !== null} onOpenChange={(open) => !open && setListingToCancel(null)}>
        <AlertDialogContent className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm">
          <AlertDialogHeader>
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircleIcon size={20} />
              <AlertDialogTitle className="text-base font-bold text-zinc-900 dark:text-white">
                Cancel Waste Listing?
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-zinc-500 dark:text-zinc-400 pt-2">
              Are you sure you want to cancel listing <span className="font-mono font-bold text-zinc-700 dark:text-zinc-300">#LST-{(listingToCancel || 0).toString().padStart(5, '0')}</span>? This action cannot be undone and will release scheduled logistics.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-4">
            <AlertDialogCancel className="h-9 text-xs rounded-sm cursor-pointer" onClick={() => setListingToCancel(null)}>
              Keep Listing
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-9 text-xs rounded-sm bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer"
              onClick={confirmCancelListing}
            >
              Confirm Cancel
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Cancellation Confirmation Alert Dialog */}
      <AlertDialog open={isBulkCancelOpen} onOpenChange={setIsBulkCancelOpen}>
        <AlertDialogContent className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm">
          <AlertDialogHeader>
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircleIcon size={20} />
              <AlertDialogTitle className="text-base font-bold text-zinc-900 dark:text-white">
                Bulk Cancel {selectedIds.length} Waste Listings?
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-zinc-500 dark:text-zinc-400 pt-2">
              Are you sure you want to cancel <span className="font-bold text-zinc-700 dark:text-zinc-300">{selectedIds.length} selected waste listings</span>? All assigned logistics requests will be terminated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-4">
            <AlertDialogCancel className="h-9 text-xs rounded-sm cursor-pointer" onClick={() => setIsBulkCancelOpen(false)}>
              Back
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-9 text-xs rounded-sm bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer"
              onClick={confirmBulkCancel}
            >
              Cancel {selectedIds.length} Listings
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MyListings;
