import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DeliveryTruck01Icon,
  Comment01Icon,
  Navigation01Icon,
  Share01Icon,
  FavouriteIcon,
  ShieldKeyIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { getExternalOsmDirectionsUrl } from '../../lib/osm';
import { toast } from 'react-hot-toast';

interface StickyActionPanelProps {
  factory: any;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onRequestPickup?: () => void;
}

export const StickyActionPanel: React.FC<StickyActionPanelProps> = ({
  factory,
  isFavorite,
  onToggleFavorite,
  onRequestPickup,
}) => {
  const navigate = useNavigate();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: factory?.name || 'Recycling Factory',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Factory link copied to clipboard');
    }
  };

  const openNavigation = () => {
    const lat = Number(factory?.latitude);
    const lng = Number(factory?.longitude);
    const fullAddress = [factory?.address, factory?.city, factory?.state].filter(Boolean).join(', ');
    const url =
      Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0
        ? getExternalOsmDirectionsUrl(lat, lng)
        : `https://www.openstreetmap.org/search?query=${encodeURIComponent(fullAddress)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono sticky top-20">
      <div className="space-y-1">
        <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
          <ShieldKeyIcon size={10} className="mr-1 inline" /> VERIFIED RECYCLING PARTNER
        </Badge>
        <h4 className="text-sm font-black text-zinc-900 dark:text-white truncate">{factory?.name}</h4>
        <p className="text-[11px] text-zinc-500 truncate">{factory?.city}, {factory?.state}</p>
      </div>

      <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
        {onRequestPickup && (
          <Button
            onClick={onRequestPickup}
            size="lg"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono shadow-md cursor-pointer h-11"
          >
            <DeliveryTruck01Icon size={16} className="mr-2" /> Request Waste Pickup
          </Button>
        )}

        <Button
          onClick={() => navigate('/chat')}
          variant="outline"
          size="sm"
          className="w-full border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono cursor-pointer"
        >
          <Comment01Icon size={14} className="mr-1.5" /> Message Facility Dispatch
        </Button>

        <Button
          onClick={openNavigation}
          variant="outline"
          size="sm"
          className="w-full border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono cursor-pointer"
        >
          <Navigation01Icon size={14} className="mr-1.5" /> Open Maps Navigation
        </Button>

        <div className="grid grid-cols-2 gap-2 pt-2">
          {onToggleFavorite && (
            <Button
              onClick={onToggleFavorite}
              variant="outline"
              size="sm"
              className={`text-xs font-mono cursor-pointer ${
                isFavorite ? 'text-red-500 border-red-500/40 bg-red-500/10' : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <FavouriteIcon size={14} className="mr-1" /> {isFavorite ? 'Saved' : 'Favorite'}
            </Button>
          )}

          <Button
            onClick={handleShare}
            variant="outline"
            size="sm"
            className="text-xs font-mono text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            <Share01Icon size={14} className="mr-1" /> Share
          </Button>
        </div>
      </div>
    </Card>
  );
};
