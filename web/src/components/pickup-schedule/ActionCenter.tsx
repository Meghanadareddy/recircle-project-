import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Comment01Icon,
  Location01Icon,
  CallIcon,
  Download01Icon,
  Share01Icon,
  ShieldKeyIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { toast } from 'react-hot-toast';
import { exportPickupManifestPdf } from '../../lib/exportUtils';

interface ActionCenterProps {
  pickup: any;
}

export const ActionCenter: React.FC<ActionCenterProps> = ({ pickup }) => {
  const navigate = useNavigate();

  const handleDownloadSummary = () => {
    if (!pickup) return;
    exportPickupManifestPdf(pickup, 'manifest');
    toast.success(`Downloaded pickup manifest PDF #${pickup.id}.`);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Pickup #${pickup?.id} Schedule`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Pickup tracking link copied to clipboard');
    }
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs sticky top-20">
      <div className="space-y-1">
        <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
          <ShieldKeyIcon size={10} className="mr-1 inline" /> LOGISTICS ACTION CENTER
        </Badge>
        <h4 className="text-sm font-black text-zinc-900 dark:text-white">PICKUP #{pickup?.id}</h4>
      </div>

      <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
        {['collected', 'waste_collected', 'processing', 'completed'].includes((pickup?.status || '').toLowerCase()) ? (
          <Button
            onClick={() => navigate(`/app/pickups/${pickup?.id || 1}/summary`)}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs font-mono shadow-md cursor-pointer h-10 border border-emerald-500/30"
          >
            <Location01Icon size={16} className="mr-2 text-white" /> View Pickup Summary
          </Button>
        ) : (
          <Button
            onClick={() => navigate(`/app/pickups/${pickup?.id || 1}/live-tracking`)}
            className="w-full bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-bold text-xs font-mono shadow-md cursor-pointer h-10 border border-zinc-700"
          >
            <Location01Icon size={16} className="mr-2 text-emerald-400" /> Track Driver Location
          </Button>
        )}

        <Button
          onClick={() => navigate(`/app/pickups/${pickup?.id || 1}/chat`)}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono shadow-md cursor-pointer h-10"
        >
          <Comment01Icon size={16} className="mr-2" /> Live Dispatch Chat
        </Button>

        <Button
          onClick={() => toast.success(`Calling driver...`)}
          variant="outline"
          className="w-full border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono cursor-pointer"
        >
          <CallIcon size={14} className="mr-1.5" /> Call Assigned Driver
        </Button>

        <Button
          onClick={handleDownloadSummary}
          variant="outline"
          className="w-full border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono cursor-pointer"
        >
          <Download01Icon size={14} className="mr-1.5" /> Download Manifest
        </Button>

        <Button
          onClick={handleShare}
          variant="outline"
          className="w-full border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono cursor-pointer"
        >
          <Share01Icon size={14} className="mr-1.5" /> Share Tracking Link
        </Button>
      </div>
    </Card>
  );
};
