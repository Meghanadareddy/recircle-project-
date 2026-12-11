import React, { useState } from 'react';
import { useAvailableWaste } from '../../hooks/useWaste';
import { MarketplaceHero } from '../../components/factory/marketplace/MarketplaceHero';
import { MarketplaceSearch } from '../../components/factory/marketplace/MarketplaceSearch';
import { MarketplaceFilterSidebar } from '../../components/factory/marketplace/MarketplaceFilterSidebar';
import { MarketplaceToolbar } from '../../components/factory/marketplace/MarketplaceToolbar';
import type { MarketplaceViewMode } from '../../components/factory/marketplace/MarketplaceToolbar';
import { MarketplaceGrid } from '../../components/factory/marketplace/MarketplaceGrid';
import { ListingPreviewSheet } from '../../components/factory/marketplace/ListingPreviewSheet';
import { MarketplaceSkeleton } from '../../components/factory/marketplace/MarketplaceSkeleton';
import { MarketplaceErrorState } from '../../components/factory/marketplace/MarketplaceErrorState';
import { MarketplaceEmptyState } from '../../components/factory/marketplace/MarketplaceEmptyState';

export const AvailableWaste: React.FC = () => {
  const { data: listingsData = [], isLoading, isError, refetch } = useAvailableWaste();

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [radius, setRadius] = useState('25');
  const [viewMode, setViewMode] = useState<MarketplaceViewMode>('grid');
  const [selectedListing, setSelectedListing] = useState<any | null>(null);

  const rawListings = Array.isArray(listingsData) ? listingsData : (listingsData as any).items || [];

  const filteredListings = rawListings.filter((item: any) => {
    if (category !== 'all' && item.category_name !== category) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const title = (item.title || item.category_name || '').toLowerCase();
      const addr = (item.address || '').toLowerCase();
      return title.includes(q) || addr.includes(q);
    }
    return true;
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategory('all');
    setRadius('25');
  };

  if (isLoading) {
    return <MarketplaceSkeleton />;
  }

  if (isError) {
    return (
      <MarketplaceErrorState
        title="Unable to connect to waste marketplace"
        message="A network or server error occurred while retrieving available recyclable materials."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Hero Marketplace Banner */}
      <MarketplaceHero totalListings={filteredListings.length} />

      {/* 2. Global Search Bar */}
      <MarketplaceSearch value={searchQuery} onChange={setSearchQuery} />

      {/* 3. Main Marketplace Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filter Sidebar (3 cols on Desktop) */}
        <div className="lg:col-span-3 space-y-4">
          <MarketplaceFilterSidebar
            category={category}
            onCategoryChange={setCategory}
            radius={radius}
            onRadiusChange={setRadius}
            onReset={handleResetFilters}
          />
        </div>

        {/* Listings Workspace (9 cols on Desktop) */}
        <div className="lg:col-span-9 space-y-4">
          <MarketplaceToolbar
            viewMode={viewMode}
            onViewChange={setViewMode}
            count={filteredListings.length}
          />

          {filteredListings.length === 0 ? (
            <MarketplaceEmptyState onResetFilters={handleResetFilters} />
          ) : (
            <MarketplaceGrid
              listings={filteredListings}
              viewMode={viewMode}
              onPreview={(item) => setSelectedListing(item)}
            />
          )}
        </div>
      </div>

      {/* 4. Side Sheet Preview Drawer */}
      <ListingPreviewSheet
        listing={selectedListing}
        isOpen={!!selectedListing}
        onClose={() => setSelectedListing(null)}
      />
    </div>
  );
};

export default AvailableWaste;
