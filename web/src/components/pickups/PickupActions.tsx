import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ViewIcon,
  Comment01Icon,
  FactoryIcon,
  Download01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Settings02Icon,
} from 'hugeicons-react';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';
import { exportPickupManifestPdf } from '../../lib/exportUtils';

interface PickupActionsProps {
  pickup: any;
  onOpenTimelineDialog?: () => void;
}

export const PickupActions: React.FC<PickupActionsProps> = ({
  pickup,
  onOpenTimelineDialog,
}) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const handleDownloadReceipt = () => {
    exportPickupManifestPdf(pickup, 'receipt');
    toast.success(`Downloaded pickup receipt PDF #${pickup.id}.`);
  };

  const handleCancelRequest = () => {
    toast.error(`Cancellation request for pickup #${pickup.id} submitted`);
  };

  const listing = pickup?.listing || pickup?.waste_listing;
  const listingStatus = (listing?.status || '').toLowerCase();
  const rawStatus = (pickup?.status || listingStatus || '').toLowerCase();
  const isCollectedOrLater = ['collected', 'waste_collected', 'processing', 'recycled', 'completed'].includes(rawStatus);

  return (
    <div className="flex items-center space-x-2 flex-wrap gap-y-2 font-mono text-xs">
      {/* Role-Specific Action Buttons after Waste Collection */}
      {isCollectedOrLater && (
        user?.role === 'factory' ? (
          <Button
            onClick={() => navigate(`/factory/pickups/${pickup.id}/processing`)}
            size="sm"
            className="h-8 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Settings02Icon size={14} className="mr-1.5" /> Continue Processing →
          </Button>
        ) : (
          <Button
            onClick={() => navigate(`/app/pickups/${pickup.id}/summary`)}
            size="sm"
            className="h-8 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <CheckmarkCircle02Icon size={14} className="mr-1.5" /> View Pickup Summary
          </Button>
        )
      )}

      {onOpenTimelineDialog && (
        <Button
          onClick={onOpenTimelineDialog}
          variant="outline"
          size="sm"
          className="h-8 text-[11px] font-bold border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 cursor-pointer"
        >
          <ViewIcon size={14} className="mr-1.5" /> Full Audit Trail
        </Button>
      )}

      {pickup.factory && (
        <Button
          onClick={() => navigate(`/factories/${pickup.factory.id || pickup.factory}`)}
          variant="outline"
          size="sm"
          className="h-8 text-[11px] font-bold border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 cursor-pointer"
        >
          <FactoryIcon size={14} className="mr-1.5" /> Hub Profile
        </Button>
      )}

      <Button
        onClick={() => navigate('/chat')}
        variant="outline"
        size="sm"
        className="h-8 text-[11px] font-bold border-zinc-200 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 cursor-pointer"
      >
        <Comment01Icon size={14} className="mr-1.5" /> Live Chat
      </Button>

      <Button
        onClick={handleDownloadReceipt}
        variant="ghost"
        size="sm"
        className="h-8 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
      >
        <Download01Icon size={14} className="mr-1" /> Receipt
      </Button>

      {pickup.status?.toLowerCase() === 'pending' && (
        <Button
          onClick={handleCancelRequest}
          variant="ghost"
          size="sm"
          className="h-8 text-[11px] text-red-500 hover:bg-red-500/10 cursor-pointer"
        >
          <Cancel01Icon size={14} className="mr-1" /> Cancel
        </Button>
      )}
    </div>
  );
};
