import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PencilEdit02Icon,
  Upload01Icon,
  DeliveryTruck01Icon,
  Comment01Icon,
  Cancel01Icon,
  Share01Icon,
  Copy01Icon,
  Download01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface QuickActionsPanelProps {
  listing: any;
  onUpload?: () => void;
  onEdit?: () => void;
  onCancel?: () => void;
  onDownload?: () => void;
}

export const QuickActionsPanel: React.FC<QuickActionsPanelProps> = ({
  listing,
  onUpload,
  onEdit,
  onCancel,
  onDownload,
}) => {
  const navigate = useNavigate();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: listing?.title || 'Waste Listing',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Listing URL copied to clipboard');
    }
  };

  const handleDuplicate = () => {
    toast.success('Listing details cloned. Redirecting to wizard...');
    navigate('/upload');
  };

  const isCancelled = listing?.status?.toLowerCase() === 'cancelled';
  const isCompleted = listing?.status?.toLowerCase() === 'completed';

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 sticky top-20">
      <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider font-mono border-b border-zinc-100 dark:border-zinc-800 pb-2">
        Quick Actions Workspace
      </h3>

      <div className="space-y-2">
        {onEdit && !isCompleted && !isCancelled && (
          <Button
            onClick={onEdit}
            variant="outline"
            className="w-full justify-start text-xs font-bold font-mono border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <PencilEdit02Icon size={16} className="mr-2 text-emerald-500" /> Edit Listing
          </Button>
        )}

        {onUpload && !isCompleted && !isCancelled && (
          <Button
            onClick={onUpload}
            variant="outline"
            className="w-full justify-start text-xs font-bold font-mono border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <Upload01Icon size={16} className="mr-2 text-blue-500" /> Upload Material Photos
          </Button>
        )}

        <Button
          onClick={() => navigate('/requests')}
          variant="outline"
          className="w-full justify-start text-xs font-bold font-mono border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <DeliveryTruck01Icon size={16} className="mr-2 text-indigo-500" /> Track Logistics
        </Button>

        <Button
          onClick={() => navigate('/chat')}
          variant="outline"
          className="w-full justify-start text-xs font-bold font-mono border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <Comment01Icon size={16} className="mr-2 text-purple-500" /> Open Support Chat
        </Button>

        {onDownload && (
          <Button
            onClick={onDownload}
            variant="outline"
            className="w-full justify-start text-xs font-bold font-mono border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <Download01Icon size={16} className="mr-2 text-amber-500" /> Download PDF Receipt
          </Button>
        )}

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <Button
            onClick={handleShare}
            variant="ghost"
            size="sm"
            className="text-xs font-mono font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <Share01Icon size={14} className="mr-1" /> Share
          </Button>
          <Button
            onClick={handleDuplicate}
            variant="ghost"
            size="sm"
            className="text-xs font-mono font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <Copy01Icon size={14} className="mr-1" /> Clone
          </Button>
        </div>

        {onCancel && !isCompleted && !isCancelled && (
          <Button
            onClick={onCancel}
            variant="ghost"
            size="sm"
            className="w-full text-xs font-mono font-bold text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer mt-2"
          >
            <Cancel01Icon size={14} className="mr-1.5" /> Cancel Waste Listing
          </Button>
        )}
      </div>
    </Card>
  );
};
