import React from 'react';
import { DeliveryTruck01Icon, RefreshIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { PickupCard } from './PickupCard';
import { EmptyPickupState } from './EmptyPickupState';
import { WidgetErrorState } from './WidgetErrorState';
import {
  useWasteListingPickups,
  useAcceptPickupOffer,
  useRejectPickupOffer,
} from '../../hooks/useWaste';

interface PickupManagementPanelProps {
  listingId: number | string;
}

export const PickupManagementPanel: React.FC<PickupManagementPanelProps> = ({ listingId }) => {
  const { data: pickups = [], isLoading, isError, refetch } = useWasteListingPickups(listingId);

  const acceptMutation = useAcceptPickupOffer();
  const rejectMutation = useRejectPickupOffer();

  const handleAccept = (pickupId: number) => {
    acceptMutation.mutate(pickupId);
  };

  const handleReject = (pickupId: number) => {
    rejectMutation.mutate({ pickupId });
  };

  if (isError) {
    return <WidgetErrorState title="Failed to load pickup offers" onRetry={refetch} />;
  }

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <DeliveryTruck01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Factory Pickup Requests & Logistics ({pickups.length})
          </h3>
        </div>
        <Button
          onClick={() => refetch()}
          variant="ghost"
          size="sm"
          className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white text-xs font-mono"
        >
          <RefreshIcon size={14} className="mr-1" /> Refresh Offers
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <div className="h-24 bg-zinc-100 dark:bg-zinc-800 rounded-md animate-pulse" />
        </div>
      ) : pickups.length === 0 ? (
        <EmptyPickupState />
      ) : (
        <div className="space-y-3">
          {pickups.map((pickup: any) => (
            <PickupCard
              key={pickup.id}
              pickup={pickup}
              onAccept={handleAccept}
              onReject={handleReject}
              isAccepting={acceptMutation.isPending}
              isRejecting={rejectMutation.isPending}
            />
          ))}
        </div>
      )}
    </Card>
  );
};
