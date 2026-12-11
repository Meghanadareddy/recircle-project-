import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useSearchFactories } from '../../hooks/useFactory';
import { FactoriesHeader } from '../../components/factories/FactoriesHeader';
import { FactorySearch } from '../../components/factories/FactorySearch';
import { FactoryFilterSidebar } from '../../components/factories/FactoryFilterSidebar';
import type { FactoryFilterState } from '../../components/factories/FactoryFilterSidebar';
import { FactoryResultsToolbar } from '../../components/factories/FactoryResultsToolbar';
import type { ViewMode } from '../../components/factories/FactoryResultsToolbar';
import { FactoryGrid } from '../../components/factories/FactoryGrid';
import { FactoryMap } from '../../components/factories/FactoryMap';
import { FactoryCompareDialog } from '../../components/factories/FactoryCompareDialog';
import { NearbyAnalytics } from '../../components/factories/NearbyAnalytics';
import { RecommendedFactories } from '../../components/factories/RecommendedFactories';
import { FactoriesSkeleton } from '../../components/factories/FactoriesSkeleton';
import { SearchErrorState } from '../../components/factories/SearchErrorState';
import { Button } from '../../components/ui/button';

export const SearchFactories: React.FC = () => {
  const navigate = useNavigate();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FactoryFilterState>({
    radiusKm: 25,
    isVerified: false,
  });
  const [sortBy, setSortBy] = useState('nearest');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Interactivity State
  const [selectedFactoryId, setSelectedFactoryId] = useState<number | null>(null);
  const [comparedIds, setComparedIds] = useState<number[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [isCompareDialogOpen, setIsCompareDialogOpen] = useState(false);

  // Live Query from backend API
  const queryParams = {
    search: searchQuery.trim() || undefined,
    radius: filters.radiusKm,
    verified: filters.isVerified ? true : undefined,
    rating: filters.minRating,
    category: filters.categoryId,
    limit: 30,
  };

  const { data, isLoading, isError, refetch } = useSearchFactories(queryParams);
  const factories = data?.items || [];
  const totalCount = data?.total || factories.length;

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilters({ radiusKm: 25, isVerified: false });
    setSortBy('nearest');
    setSelectedFactoryId(null);
    toast.success('Filters reset to default');
  };

  const handleToggleCompare = (id: number) => {
    if (comparedIds.includes(id)) {
      setComparedIds(comparedIds.filter((item) => item !== id));
      toast.success('Removed from compare list');
    } else {
      if (comparedIds.length >= 4) {
        toast.error('You can compare a maximum of 4 factories at a time');
        return;
      }
      setComparedIds([...comparedIds, id]);
      toast.success('Added to compare list');
    }
  };

  const handleToggleFavorite = (id: number) => {
    if (favoriteIds.includes(id)) {
      setFavoriteIds(favoriteIds.filter((item) => item !== id));
      toast.success('Removed from favorites');
    } else {
      setFavoriteIds([...favoriteIds, id]);
      toast.success('Saved to favorites');
    }
  };

  const handleRemoveFilterTag = (key: keyof FactoryFilterState) => {
    if (key === 'radiusKm') {
      setFilters({ ...filters, radiusKm: 25 });
    } else {
      setFilters({ ...filters, [key]: undefined });
    }
  };

  const handleRequestPickup = (factory: any) => {
    toast.success(`Opening pickup request for ${factory.name}...`);
    navigate('/upload');
  };

  const comparedFactoriesList = factories.filter((f: any) => comparedIds.includes(f.id));

  if (isLoading) {
    return <FactoriesSkeleton />;
  }

  if (isError) {
    return (
      <SearchErrorState
        title="Failed to load recycling factories"
        message="An error occurred while connecting to the factory discovery server."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* 1. Hero Header */}
      <FactoriesHeader totalFactories={totalCount} />

      {/* 2. Command-Style Search Bar */}
      <FactorySearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectFactory={(f) => setSelectedFactoryId(f.id)}
      />

      {/* 3. Nearby Proximity Analytics */}
      <NearbyAnalytics factories={factories} />

      {/* 4. Top Recommended Partners Carousel */}
      <RecommendedFactories
        factories={factories}
        onSelectFactory={(f) => setSelectedFactoryId(f.id)}
      />

      {/* 5. Main Results Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Filter Sidebar (3 cols on Desktop) */}
        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-20">
            <FactoryFilterSidebar
              filters={filters}
              onFilterChange={setFilters}
              onReset={handleResetFilters}
            />
          </div>
        </div>

        {/* Right Results & Interactive Map (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          {/* Results Toolbar */}
          <FactoryResultsToolbar
            totalResults={totalCount}
            filters={filters}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onRemoveFilter={handleRemoveFilterTag}
            onRefresh={refetch}
          />

          {/* Interactive Map (Rendered on top if ViewMode === 'map' or on split) */}
          <div className={viewMode === 'map' ? 'h-[500px]' : 'h-72 sm:h-80'}>
            <FactoryMap
              factories={factories}
              selectedFactoryId={selectedFactoryId}
              onSelectFactory={(f) => setSelectedFactoryId(f.id)}
            />
          </div>

          {/* Results Grid / List / Compact */}
          <FactoryGrid
            factories={factories}
            viewMode={viewMode}
            selectedFactoryId={selectedFactoryId}
            comparedIds={comparedIds}
            favoriteIds={favoriteIds}
            onSelectFactory={(f) => setSelectedFactoryId(f.id)}
            onToggleCompare={handleToggleCompare}
            onToggleFavorite={handleToggleFavorite}
            onRequestPickup={handleRequestPickup}
            onResetFilters={handleResetFilters}
            onExpandRadius={() => setFilters({ ...filters, radiusKm: 50 })}
          />
        </div>
      </div>

      {/* Floating Compare Bar */}
      {comparedIds.length > 0 && (
        <div className="fixed bottom-6 right-6 z-40 bg-zinc-900 text-white p-3 px-4 rounded-md shadow-2xl border border-zinc-700 flex items-center space-x-3 text-xs font-mono">
          <span>
            <strong className="text-emerald-400">{comparedIds.length}</strong> Facilities Selected for Comparison
          </span>
          <Button
            onClick={() => setIsCompareDialogOpen(true)}
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono"
          >
            Compare Now
          </Button>
        </div>
      )}

      {/* Multi-Factory Comparison Modal */}
      <FactoryCompareDialog
        isOpen={isCompareDialogOpen}
        onClose={() => setIsCompareDialogOpen(false)}
        comparedFactories={comparedFactoriesList}
        onRemove={handleToggleCompare}
      />
    </div>
  );
};

export default SearchFactories;
