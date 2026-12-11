import React from 'react';
import { useParams } from 'react-router-dom';
import { useWasteListingDetails } from '../../hooks/useWaste';
import { WasteHero } from '../../components/factory/waste/WasteHero';
import { WasteGallery } from '../../components/factory/waste/WasteGallery';
import { WasteInformationCard } from '../../components/factory/waste/WasteInformationCard';
import { PickupInformationCard } from '../../components/factory/waste/PickupInformationCard';
import { OwnerInformationCard } from '../../components/factory/waste/OwnerInformationCard';
import { PickupActionPanel } from '../../components/factory/waste/PickupActionPanel';
import { WasteDetailSkeleton } from '../../components/factory/waste/WasteDetailSkeleton';
import { WasteDetailErrorState } from '../../components/factory/waste/WasteDetailErrorState';
import { WasteDetailEmptyState } from '../../components/factory/waste/WasteDetailEmptyState';

export const WasteRequestDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: listing, isLoading, isError, refetch } = useWasteListingDetails(id || '');

  if (isLoading) {
    return <WasteDetailSkeleton />;
  }

  if (isError) {
    return (
      <WasteDetailErrorState
        title="Unable to load material lot inspection report"
        message="A network error occurred while retrieving listing details."
        onRetry={refetch}
      />
    );
  }

  if (!listing) {
    return <WasteDetailEmptyState />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 font-sans">
      {/* 1. Hero Inspection Banner */}
      <WasteHero listing={listing} />

      {/* 2. Full-Width High-Res Image Gallery */}
      <WasteGallery images={listing.images || (listing as any).image_urls || []} />

      {/* 3. Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          <WasteInformationCard listing={listing} />
          <PickupInformationCard listing={listing} />
        </div>

        {/* Right Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          <OwnerInformationCard user={listing.user || (listing as any).owner} />
        </div>
      </div>

      {/* 4. Sticky Procurement Action Panel */}
      <PickupActionPanel listing={listing} />
    </div>
  );
};

export default WasteRequestDetail;
