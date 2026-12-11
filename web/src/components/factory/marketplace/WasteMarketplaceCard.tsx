import React, { useState } from 'react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Location01Icon, PackageIcon, Coins01Icon, ViewIcon, ArrowRight01Icon, Navigation01Icon, CheckmarkBadge01Icon } from 'hugeicons-react';
import { toast } from 'react-hot-toast';
import { getFullImageUrl } from './ListingPreviewSheet';
import { pickupApi } from '../../../api';

interface WasteMarketplaceCardProps {
  listing: any;
  onPreview: (listing: any) => void;
}

const getCategoryFallbackImage = (categoryName: string): string => {
  const cat = (categoryName || '').toLowerCase();
  if (cat.includes('plastic') || cat.includes('hdpe') || cat.includes('pet')) {
    return 'https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=600&q=80';
  }
  if (cat.includes('paper') || cat.includes('cardboard')) {
    return 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=600&q=80';
  }
  if (cat.includes('metal') || cat.includes('iron') || cat.includes('aluminum')) {
    return 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80';
  }
  if (cat.includes('glass')) {
    return 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&w=600&q=80';
  }
  if (cat.includes('e-waste') || cat.includes('electronic') || cat.includes('battery')) {
    return 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80';
  }
  return 'https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=600&q=80';
};

export const WasteMarketplaceCard: React.FC<WasteMarketplaceCardProps> = ({
  listing,
  onPreview,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRequested, setHasRequested] = useState(
    listing?.status?.toLowerCase() === 'requested' || listing?.status?.toLowerCase() === 'pending'
  );

  const title = listing.title || listing.category_name || 'Recyclable Material Lot';
  const category = listing.category_name || 'Plastic';
  const weight = listing.quantity_kg || listing.estimated_weight || listing.weight || 25;
  const unit = listing.quantity_unit || 'KG';
  const reward = listing.estimated_reward || listing.reward || (weight * 6);
  const address = listing.pickup_address || listing.address || 'Bandra West';
  const city = listing.pickup_city || listing.city || 'Mumbai';
  const fullLocation = address.includes(city) ? address : `${address}, ${city}`;

  const rawImages = listing.images || [];
  const processedImages: string[] = Array.isArray(rawImages)
    ? rawImages.map(getFullImageUrl).filter((img): img is string => img !== null)
    : [];

  const fallback = getCategoryFallbackImage(category);
  const cardImage = processedImages.length > 0 ? processedImages[0] : fallback;

  const handleRequestPickup = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSubmitting || hasRequested) return;
    setIsSubmitting(true);
    try {
      await pickupApi.createPickupRequest({
        waste_listing_id: listing.id,
        offered_price: reward,
        message: `Factory pickup request for ${title}`,
      });
      setHasRequested(true);
      toast.success('Pickup request submitted and saved to database!');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to submit pickup request.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800/80 hover:border-emerald-500/50 hover:shadow-md hover:shadow-emerald-500/5 transition-all duration-200 rounded-sm p-4 group font-sans flex flex-col justify-between space-y-3 relative overflow-hidden">
      {/* Top Accent Subtle Glow Line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10" />

      <div className="space-y-3">
        {/* Image Thumbnail Banner */}
        <div className="relative w-full h-36 rounded-sm overflow-hidden border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900">
          <img
            src={cardImage}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallback;
            }}
          />
          <Badge className="absolute top-2 left-2 bg-emerald-500/90 text-white font-mono font-bold text-[9px] uppercase tracking-wider shadow-sm border-none rounded-sm px-2 py-0.5">
            {category}
          </Badge>
          
          {hasRequested ? (
            <Badge className="absolute top-2 right-2 bg-black/85 backdrop-blur-md text-emerald-400 border border-emerald-500/40 font-mono text-[9px] uppercase font-bold px-2 py-0.5 rounded-sm">
              REQUESTED
            </Badge>
          ) : (
            <div className="absolute bottom-2 right-2 flex items-center gap-1 text-[9px] text-white bg-black/75 backdrop-blur-xs font-mono font-medium px-2 py-0.5 rounded-sm">
              <Navigation01Icon size={10} className="text-emerald-400" />
              <span>12.4 km</span>
            </div>
          )}
        </div>

        {/* Title & Address */}
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors line-clamp-1 font-mono">
            {title}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-1 font-medium line-clamp-1">
            <Location01Icon size={13} className="text-emerald-500 shrink-0" />
            <span>{fullLocation}</span>
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
          {/* Total Weight Tile */}
          <div className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/60 dark:border-zinc-800/70 rounded-sm p-2.5 space-y-1">
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase font-bold tracking-wider block">
              Total Weight
            </span>
            <div className="flex items-center space-x-1.5 text-xs font-extrabold text-zinc-900 dark:text-white">
              <PackageIcon size={14} className="text-blue-500 shrink-0" />
              <span>{weight} {unit}</span>
            </div>
          </div>

          {/* Estimated Escrow Tile */}
          <div className="bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/20 dark:border-emerald-800/40 rounded-sm p-2.5 space-y-1">
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400/80 uppercase font-bold tracking-wider block">
              Est. Escrow
            </span>
            <div className="flex items-center space-x-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              <Coins01Icon size={14} className="text-emerald-500 shrink-0" />
              <span>₹{reward}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 font-mono text-xs">
        <Button
          onClick={() => onPreview(listing)}
          variant="outline"
          size="sm"
          className="w-1/2 border-zinc-200 dark:border-zinc-700/80 bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold text-xs py-1.5 rounded-sm cursor-pointer transition-all flex items-center justify-center gap-1.5"
        >
          <ViewIcon size={14} />
          <span>Quick View</span>
        </Button>

        {hasRequested ? (
          <Button
            disabled
            size="sm"
            className="w-1/2 bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-bold text-xs py-1.5 rounded-sm cursor-default flex items-center justify-center gap-1.5"
          >
            <CheckmarkBadge01Icon size={14} className="text-emerald-400" />
            <span>Requested</span>
          </Button>
        ) : (
          <Button
            onClick={handleRequestPickup}
            disabled={isSubmitting}
            size="sm"
            className="w-1/2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 rounded-sm cursor-pointer shadow-xs transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Requesting...' : 'Request Pickup'}</span>
            <ArrowRight01Icon size={14} />
          </Button>
        )}
      </div>
    </Card>
  );
};
