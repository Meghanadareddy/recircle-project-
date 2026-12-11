import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../../ui/sheet';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Location01Icon, PackageIcon, Coins01Icon, UserIcon, Image01Icon, ShieldKeyIcon, ArrowRight01Icon, CheckmarkBadge01Icon } from 'hugeicons-react';
import { toast } from 'react-hot-toast';
import { pickupApi } from '../../../api';

interface ListingPreviewSheetProps {
  listing: any | null;
  isOpen: boolean;
  onClose: () => void;
}

export const getFullImageUrl = (url: any): string | null => {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:image/') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `http://localhost:8000${trimmed}`;
  }
  if (/\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(trimmed)) {
    return `http://localhost:8000/${trimmed}`;
  }
  return null;
};

const getCategoryFallbackImage = (categoryName: string): string => {
  const cat = (categoryName || '').toLowerCase();
  if (cat.includes('plastic') || cat.includes('hdpe') || cat.includes('pet')) {
    return 'https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=1000&q=80';
  }
  if (cat.includes('paper') || cat.includes('cardboard')) {
    return 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1000&q=80';
  }
  if (cat.includes('metal') || cat.includes('iron') || cat.includes('aluminum')) {
    return 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1000&q=80';
  }
  if (cat.includes('glass')) {
    return 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&w=1000&q=80';
  }
  if (cat.includes('e-waste') || cat.includes('electronic') || cat.includes('battery')) {
    return 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80';
  }
  return 'https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=1000&q=80';
};

export const ListingPreviewSheet: React.FC<ListingPreviewSheetProps> = ({
  listing,
  isOpen,
  onClose,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRequested, setHasRequested] = useState(
    listing?.status?.toLowerCase() === 'requested' || listing?.status?.toLowerCase() === 'pending'
  );

  if (!listing) return null;

  const title = listing.title || listing.category_name || 'Recyclable Material Lot';
  const category = listing.category_name || 'Plastic';
  const weight = listing.quantity_kg || listing.estimated_weight || listing.weight || 25;
  const unit = listing.quantity_unit || 'KG';
  const reward = listing.estimated_reward || listing.reward || (weight * 6);
  const address = listing.pickup_address || listing.address || 'Bandra West, Mumbai';
  const ownerName = listing.user?.name || listing.owner?.name || 'Verified Recycler Partner';

  const fallback = getCategoryFallbackImage(category);
  const rawImages = listing.images || [];
  const processedImages: string[] = Array.isArray(rawImages)
    ? rawImages.map(getFullImageUrl).filter((img): img is string => img !== null)
    : [];

  const images: string[] = processedImages.length > 0 ? processedImages : [fallback];

  const handleSubmitProcurement = async () => {
    if (isSubmitting || hasRequested) return;
    setIsSubmitting(true);
    try {
      await pickupApi.createPickupRequest({
        waste_listing_id: listing.id,
        offered_price: reward,
        message: `Procurement request submitted for ${title}`,
      });
      setHasRequested(true);
      toast.success('Pickup procurement request submitted successfully!');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to submit procurement request.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md md:max-w-lg bg-zinc-950 border-l border-zinc-800 text-white font-sans space-y-6 overflow-y-auto p-6">
        {/* Header Section */}
        <SheetHeader className="space-y-2 text-left border-b border-zinc-800/80 pb-4 font-mono">
          <div className="flex items-center justify-between">
            <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5" />
              {category}
            </Badge>

            {hasRequested ? (
              <Badge className="text-[9px] border-emerald-500/40 text-emerald-400 bg-emerald-500/20 font-mono px-2 py-0.5">
                REQUEST SUBMITTED
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[9px] border-zinc-800 text-zinc-400 bg-zinc-900 font-mono px-2 py-0.5">
                ACTIVE MATERIAL
              </Badge>
            )}
          </div>

          <SheetTitle className="text-xl font-black text-white tracking-tight">{title}</SheetTitle>
          <SheetDescription className="text-xs text-zinc-400 font-sans">
            Verified recyclable material lot available for factory procurement and pickup.
          </SheetDescription>
        </SheetHeader>

        {/* Professional Image Gallery */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span className="flex items-center gap-1.5 uppercase font-bold text-zinc-300">
              <Image01Icon size={14} className="text-emerald-400" /> Material Photos
            </span>
            <span>{images.length} {images.length === 1 ? 'Photo' : 'Photos'}</span>
          </div>

          <div className="relative w-full h-60 rounded-md overflow-hidden border border-zinc-800/80 bg-zinc-900 group shadow-lg">
            <img
              src={images[activeImageIndex] || fallback}
              alt={title}
              className="w-full h-full object-cover transition-all duration-300"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = fallback;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
            
            {images.length > 1 && (
              <Badge className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md text-white border-zinc-700 text-[10px] font-mono px-2.5 py-1">
                {activeImageIndex + 1} / {images.length}
              </Badge>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 font-mono">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-20 h-14 rounded-md overflow-hidden border shrink-0 cursor-pointer transition-all ${
                    activeImageIndex === idx ? 'border-emerald-500 ring-2 ring-emerald-500/30 opacity-100' : 'border-zinc-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallback;
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detailed Info Cards */}
        <div className="space-y-3.5 font-mono text-xs">
          {/* Material Specs */}
          <div className="p-4 rounded-md bg-zinc-900/90 border border-zinc-800/80 space-y-2.5">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
              Material Specifications
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-0.5">
                <span className="text-zinc-500 block text-[10px]">Total Lot Weight</span>
                <span className="font-extrabold text-white text-sm flex items-center">
                  <PackageIcon size={16} className="mr-1.5 text-blue-500 shrink-0" /> {weight} {unit}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-zinc-500 block text-[10px]">Escrow Value</span>
                <span className="font-extrabold text-emerald-400 text-sm flex items-center">
                  <Coins01Icon size={16} className="mr-1.5 text-emerald-500 shrink-0" /> ₹{reward}
                </span>
              </div>
            </div>
          </div>

          {/* Location & Logistics */}
          <div className="p-4 rounded-md bg-zinc-900/90 border border-zinc-800/80 space-y-2.5">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
              Pickup Location & Distance
            </span>
            <p className="text-xs text-zinc-200 flex items-start font-sans font-medium">
              <Location01Icon size={15} className="mr-2 text-emerald-500 shrink-0 mt-0.5" />
              <span>{address}</span>
            </p>
            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 border-t border-zinc-800/60">
              <span>Proximity:</span>
              <span className="text-emerald-400 font-bold">~12.4 KM from facility</span>
            </div>
          </div>

          {/* Owner Information */}
          <div className="p-4 rounded-md bg-zinc-900/90 border border-zinc-800/80 space-y-2.5">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
              Verified Material Owner
            </span>
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold shrink-0">
                <UserIcon size={18} />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                  {ownerName}
                  <ShieldKeyIcon size={12} className="text-emerald-400" />
                </h4>
                <p className="text-[10px] text-zinc-400 font-sans mt-0.5">
                  Verified Member • 100% Fulfillment Rate
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          {hasRequested ? (
            <Button
              disabled
              className="w-full h-11 bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-black text-xs font-mono rounded-md cursor-default flex items-center justify-center space-x-2 transition-all mt-2"
            >
              <CheckmarkBadge01Icon size={16} className="text-emerald-400" />
              <span>Pickup Request Submitted (Pending Review)</span>
            </Button>
          ) : (
            <Button
              onClick={handleSubmitProcurement}
              disabled={isSubmitting}
              className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs font-mono rounded-md cursor-pointer shadow-lg shadow-emerald-500/10 flex items-center justify-center space-x-2 transition-all mt-2 disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Submitting Request...' : 'Submit Pickup Procurement Request'}</span>
              <ArrowRight01Icon size={16} />
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
