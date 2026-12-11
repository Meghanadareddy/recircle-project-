import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  useWasteListingDetails,
  useWasteListingPickups,
  useCancelWasteListing,
} from '../../hooks/useWaste';
import { exportWasteListingPdf } from '../../lib/exportUtils';
import { WasteHeader } from '../../components/waste-details/WasteHeader';
import { WasteStatusBanner } from '../../components/waste-details/WasteStatusBanner';
import { WasteOverviewCard } from '../../components/waste-details/WasteOverviewCard';
import { WasteGallery } from '../../components/waste-details/WasteGallery';
import { WasteLocationCard } from '../../components/waste-details/WasteLocationCard';
import { WasteRewardCard } from '../../components/waste-details/WasteRewardCard';
import { WasteTimeline } from '../../components/waste-details/WasteTimeline';
import { PickupManagementPanel } from '../../components/waste-details/PickupManagementPanel';
import { ActivityFeed } from '../../components/waste-details/ActivityFeed';
import { MetadataCard } from '../../components/waste-details/MetadataCard';
import { NotesCard } from '../../components/waste-details/NotesCard';
import { QuickActionsPanel } from '../../components/waste-details/QuickActionsPanel';
import { FactoryDetailsSheet } from '../../components/waste-details/FactoryDetailsSheet';
import { DriverDetailsSheet } from '../../components/waste-details/DriverDetailsSheet';
import { RewardBreakdownSheet } from '../../components/waste-details/RewardBreakdownSheet';
import { WasteDetailSkeleton } from '../../components/waste-details/WasteDetailSkeleton';
import { WidgetErrorState } from '../../components/waste-details/WidgetErrorState';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';

export const WasteDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const listingId = id || '0';

  const {
    data: listing,
    isLoading: isListingLoading,
    isError: isListingError,
    refetch: refetchListing,
  } = useWasteListingDetails(listingId);

  const {
    data: pickups = [],
  } = useWasteListingPickups(listingId);

  const cancelMutation = useCancelWasteListing();

  // Active accepted or scheduled pickup
  const activePickup = pickups.find(
    (p: any) => p.status === 'accepted' || p.status === 'scheduled' || p.status === 'in_transit' || p.status === 'completed'
  ) || pickups[0];

  // Modals & Sheets State
  const [isFactorySheetOpen, setIsFactorySheetOpen] = useState(false);
  const [isDriverSheetOpen, setIsDriverSheetOpen] = useState(false);
  const [isRewardSheetOpen, setIsRewardSheetOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  const handleCancelConfirm = () => {
    cancelMutation.mutate(listingId, {
      onSuccess: () => {
        toast.success('Waste listing cancelled');
        setIsCancelDialogOpen(false);
      },
      onError: () => {
        toast.error('Failed to cancel waste listing');
      },
    });
  };

  const handleDownloadPDF = () => {
    if (!listing) return;
    exportWasteListingPdf(listing, activePickup);
    toast.success('Downloaded listing receipt PDF.');
  };

  if (isListingLoading) {
    return <WasteDetailSkeleton />;
  }

  if (isListingError || !listing) {
    return (
      <WidgetErrorState
        title="Failed to load waste listing details"
        message="The requested listing ID could not be found or you do not have permission to view it."
        onRetry={refetchListing}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Header & Breadcrumbs */}
      <WasteHeader
        listing={listing}
        onEdit={() => navigate(`/upload?edit=${listing.id}`)}
        onUpload={() => navigate(`/upload?listing_id=${listing.id}`)}
        onTrack={() => navigate('/requests')}
        onCancel={() => setIsCancelDialogOpen(true)}
        onDownload={handleDownloadPDF}
      />

      {/* 2. Smart Status Banner */}
      <WasteStatusBanner listing={listing} pickup={activePickup} />

      {/* 3. Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column Workspace (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Executive Overview & Image Gallery Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <WasteOverviewCard
              listing={listing}
              pickup={activePickup}
              onFactoryClick={() => setIsFactorySheetOpen(true)}
              onDriverClick={() => setIsDriverSheetOpen(true)}
              onRewardClick={() => setIsRewardSheetOpen(true)}
            />
            <WasteGallery
              images={listing.images || []}
              onUpload={() => navigate(`/upload?listing_id=${listing.id}`)}
            />
          </div>

          {/* Location & Map Card */}
          <WasteLocationCard listing={listing} pickup={activePickup} />

          {/* Rewards & Sustainability Card */}
          <WasteRewardCard
            listing={listing}
            onOpenBreakdown={() => setIsRewardSheetOpen(true)}
          />

          {/* Lifecycle Milestones Vertical Timeline */}
          <WasteTimeline listing={listing} pickup={activePickup} />

          {/* Factory Pickup Requests Panel */}
          <PickupManagementPanel listingId={listingId} />

          {/* Activity & Audit Feed */}
          <ActivityFeed listing={listing} pickup={activePickup} />

          {/* Listing Notes & Instructions */}
          <NotesCard description={listing.description} />

          {/* Technical Metadata & Audit */}
          <MetadataCard listing={listing} pickup={activePickup} />
        </div>

        {/* Right Sticky Quick Actions Sidebar (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <QuickActionsPanel
            listing={listing}
            onEdit={() => navigate(`/upload?edit=${listing.id}`)}
            onUpload={() => navigate(`/upload?listing_id=${listing.id}`)}
            onCancel={() => setIsCancelDialogOpen(true)}
            onDownload={handleDownloadPDF}
          />
        </div>
      </div>

      {/* 4. Interactive Slide-Over Sheets */}
      <FactoryDetailsSheet
        isOpen={isFactorySheetOpen}
        onClose={() => setIsFactorySheetOpen(false)}
        factory={activePickup?.factory}
      />

      <DriverDetailsSheet
        isOpen={isDriverSheetOpen}
        onClose={() => setIsDriverSheetOpen(false)}
        pickup={activePickup}
      />

      <RewardBreakdownSheet
        isOpen={isRewardSheetOpen}
        onClose={() => setIsRewardSheetOpen(false)}
        listing={listing}
      />

      {/* 5. Cancel Confirmation Dialog */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 rounded-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-red-600 dark:text-red-400">
              Confirm Listing Cancellation
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500">
              Are you sure you want to cancel listing "{listing?.title}"? This will decline any pending pickup offers and remove it from factory discovery lists.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex space-x-2 pt-3">
            <Button
              variant="outline"
              onClick={() => setIsCancelDialogOpen(false)}
              className="border-zinc-200 dark:border-zinc-800 text-xs font-mono"
            >
              Back
            </Button>
            <Button
              onClick={handleCancelConfirm}
              disabled={cancelMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold font-mono"
            >
              Confirm Cancellation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WasteDetail;
