import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Cancel01Icon,
  SparklesIcon,
  Comment01Icon,
  Location01Icon,
  Calendar01Icon,
  UserIcon,
  Image01Icon,
  ViewIcon,
  CheckmarkCircle02Icon,
} from 'hugeicons-react';

interface ListingDetailsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  listing: any;
  onCancelListing?: (id: number) => void;
}

export const ListingDetailsSheet: React.FC<ListingDetailsSheetProps> = ({
  isOpen,
  onClose,
  listing,
  onCancelListing,
}) => {
  const navigate = useNavigate();
  const [selectedImgUrl, setSelectedImgUrl] = useState<string | null>(null);

  if (!isOpen || !listing) return null;

  const categoryName = listing.category?.name || listing.category_name || 'Recyclable Waste';
  const ratePerKg = listing.category?.reward_rate_per_kg || 100;
  const weightKg = Number(listing.quantity_kg || listing.weight || 0);
  const totalPoints = Math.round(weightKg * ratePerKg);
  const referenceId = `#LST-${(listing.id || 0).toString().padStart(5, '0')}`;
  const effectiveStatus = (
    listing.pickup?.status || 
    listing.pickup_status || 
    (listing.pickups && listing.pickups[0]?.status) || 
    listing.status || 
    'created'
  ).toLowerCase();
  
  // Parse images array (handles strings, objects, relative URLs)
  const rawImages = listing.images || listing.photos || [];
  const images: string[] = rawImages.map((img: any) => {
    if (!img) return '';
    const src = typeof img === 'string' ? img : (img.url || img.image_url || img.file_path || '');
    if (!src) return '';
    if (src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('http://') || src.startsWith('https://')) {
      return src;
    }
    const rawUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
    const hostBase = rawUrl.replace(/\/api\/v1\/?$/, '');
    return `${hostBase}${src.startsWith('/') ? '' : '/'}${src}`;
  }).filter(Boolean);

  const pickupAddress = listing.pickup_address || listing.address || '';
  const city = listing.pickup_city || listing.city || '';
  const state = listing.pickup_state || listing.state || '';
  const pincode = listing.pickup_pincode || listing.pincode || '';
  const addressParts = [pickupAddress, city, state, pincode].filter(Boolean);
  const fullAddress = addressParts.length > 0 ? addressParts.join(', ') : 'Address not specified';

  const getStatusColor = (statusStr: string) => {
    switch (statusStr?.toLowerCase()) {
      case 'created':
      case 'draft':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'requested':
      case 'pending':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
      case 'accepted':
      case 'scheduled':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'completed':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30';
      case 'cancelled':
        return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30';
      default:
        return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/30';
    }
  };

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] overflow-hidden flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Drawer Container */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-lg bg-white dark:bg-zinc-950 h-full border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between z-10"
        >
          {/* Drawer Header */}
          <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-950">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400">
                  {referenceId}
                </span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm border uppercase ${getStatusColor(effectiveStatus)}`}>
                  {effectiveStatus}
                </span>
              </div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight line-clamp-1">
                {listing.title || 'Waste Listing Details'}
              </h2>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-white bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
              title="Close Drawer"
            >
              <Cancel01Icon size={18} />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="p-5 space-y-5 overflow-y-auto flex-1 bg-zinc-50/50 dark:bg-zinc-950">
            {/* Rewards Banner */}
            <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10 border border-emerald-200 dark:border-emerald-800/60 rounded-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-sm bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                  <SparklesIcon size={20} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">
                    Estimated Rewards
                  </span>
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    +{totalPoints.toLocaleString()} PTS
                  </div>
                </div>
              </div>

              <div className="text-right text-xs font-mono text-zinc-700 dark:text-zinc-300 font-bold">
                {weightKg} {listing.quantity_unit || 'KG'} • {categoryName}
              </div>
            </div>

            {/* Photo Inspection Gallery */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono flex items-center gap-1.5">
                  <Image01Icon size={14} className="text-emerald-500" />
                  Inspection Photos ({images.length})
                </label>
              </div>

              {images.length > 0 ? (
                <div className="space-y-2">
                  {/* Primary Featured Photo */}
                  <div className="relative group rounded-sm overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 aspect-video">
                    <img
                      src={images[0]}
                      alt="Featured Inspection"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedImgUrl(images[0])}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-mono text-xs font-bold gap-1.5 cursor-pointer"
                    >
                      <ViewIcon size={18} /> Click to Enlarge
                    </button>
                  </div>

                  {/* Thumbnail Row */}
                  {images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2">
                      {images.map((imgUrl, idx) => (
                        <div
                          key={idx}
                          onClick={() => setSelectedImgUrl(imgUrl)}
                          className="relative group rounded-sm overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 aspect-square cursor-pointer hover:border-emerald-500 transition-colors"
                        >
                          <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-white dark:bg-zinc-900 rounded-sm border border-dashed border-zinc-300 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                  No photos uploaded for this listing.
                </div>
              )}
            </div>

            {/* Material Specifications */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono">
                Material Specifications
              </label>

              <div className="p-4 bg-white dark:bg-zinc-900 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-2.5 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400">Category:</span>
                  <span className="font-bold text-zinc-900 dark:text-white px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-sm">
                    {categoryName}
                  </span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400">Reward Rate:</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    +{ratePerKg} pts / kg
                  </span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400">Weight Volume:</span>
                  <span className="font-mono font-bold text-zinc-900 dark:text-white">
                    {weightKg} {listing.quantity_unit || 'KG'}
                  </span>
                </div>

                {listing.description && (
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">
                      Material Description:
                    </span>
                    <p className="text-zinc-800 dark:text-zinc-200 bg-zinc-50 dark:bg-zinc-800/40 p-2.5 rounded-sm border border-zinc-100 dark:border-zinc-800/60 text-xs">
                      {listing.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Material Description & Notes */}
            {(listing.description || listing.notes) && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono">
                  Material Description & Notes
                </label>
                <div className="p-4 bg-white dark:bg-zinc-900 rounded-sm border border-zinc-200 dark:border-zinc-800 text-xs space-y-2 text-zinc-700 dark:text-zinc-300">
                  {listing.description && (
                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase font-mono font-bold block mb-0.5">
                        Description
                      </span>
                      <p className="leading-relaxed font-sans">{listing.description}</p>
                    </div>
                  )}
                  {listing.notes && (
                    <div className={listing.description ? 'pt-2 border-t border-zinc-100 dark:border-zinc-800' : ''}>
                      <span className="text-[10px] text-zinc-400 uppercase font-mono font-bold block mb-0.5">
                        Pickup Notes
                      </span>
                      <p className="leading-relaxed font-mono text-[11px]">{listing.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pickup Address & Location Details */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono flex items-center gap-1.5">
                <Location01Icon size={14} className="text-emerald-500" />
                Pickup Location & Logistics
              </label>

              <div className="p-4 bg-white dark:bg-zinc-900 rounded-sm border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-mono font-bold block mb-0.5">
                    Full Pickup Address
                  </span>
                  <p className="font-semibold text-zinc-900 dark:text-white leading-relaxed">
                    {fullAddress}
                  </p>
                </div>

                {listing.pickup_latitude && listing.pickup_longitude && (
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                    <span>GPS Coordinates:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {Number(listing.pickup_latitude).toFixed(4)}° N, {Number(listing.pickup_longitude).toFixed(4)}° E
                    </span>
                  </div>
                )}

                {listing.preferred_pickup_date && (
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                    <Calendar01Icon size={15} className="text-emerald-500 shrink-0" />
                    <span>
                      Scheduled Date: <strong className="font-mono">{listing.preferred_pickup_date}</strong>
                      {listing.preferred_time_slot ? ` (${listing.preferred_time_slot})` : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Seller / Contact Info */}
            {listing.owner && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono flex items-center gap-1.5">
                  <UserIcon size={14} className="text-emerald-500" />
                  Listing Owner Information
                </label>

                <div className="p-4 bg-white dark:bg-zinc-900 rounded-sm border border-zinc-200 dark:border-zinc-800 text-xs flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-zinc-900 dark:text-white">
                      {listing.owner.full_name || listing.owner.name || 'Verified Recycler'}
                    </h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                      {listing.owner.email || listing.owner.phone_number || 'ReCircle Verified Partner'}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold rounded-sm">
                    Verified
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Drawer Footer */}
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center gap-2 bg-white dark:bg-zinc-950 font-mono text-xs">
            {['scheduled', 'in_transit', 'accepted', 'driver_assigned', 'arrived', 'completed', 'collected', 'waste_collected', 'processing', 'recycled', 'requested', 'pending'].includes(effectiveStatus) ? (
              <div className="flex items-center gap-2 w-full">
                {['collected', 'waste_collected', 'processing', 'recycled', 'completed'].includes(effectiveStatus) ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      const targetId = listing.pickup_id || listing.pickup?.id || listing.id || 1;
                      navigate(`/app/pickups/${targetId}/summary`);
                    }}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-sm text-xs font-bold border border-emerald-500/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <CheckmarkCircle02Icon size={15} /> View Pickup Summary
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      const targetId = listing.pickup_id || listing.pickup?.id || listing.id || 1;
                      navigate(`/app/pickups/${targetId}/live-tracking`);
                    }}
                    className="flex-1 py-2.5 bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-sm text-xs font-bold border border-zinc-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Location01Icon size={15} className="text-emerald-400" /> Track Pickup
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    const targetId = listing.pickup_id || listing.pickup?.id || listing.id || 1;
                    navigate(`/app/pickups/${targetId}/chat`);
                  }}
                  className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-sm text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Comment01Icon size={15} /> Open Chat
                </button>
              </div>
            ) : (
              <div className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 select-none w-full">
                <Comment01Icon size={15} className="text-zinc-400 shrink-0" />
                <span>Tracking & Chat Unlocks Once Scheduled</span>
              </div>
            )}

            {['created', 'pending', 'draft'].includes(listing.status?.toLowerCase()) && onCancelListing && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCancelListing(listing.id);
                }}
                className="w-full sm:w-auto px-4 py-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 rounded-sm text-xs font-semibold hover:bg-red-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Cancel01Icon size={15} /> Cancel
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Lightbox Image Preview Modal */}
      {selectedImgUrl && (
        <div className="fixed inset-0 z-[9999999] bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-sm border border-zinc-800 bg-zinc-950">
            <button
              onClick={() => setSelectedImgUrl(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
            >
              <Cancel01Icon size={18} />
            </button>
            <img src={selectedImgUrl} alt="Inspection Large Preview" className="max-w-full max-h-[85vh] object-contain" />
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
