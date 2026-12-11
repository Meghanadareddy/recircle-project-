import React from 'react';
import { motion } from 'framer-motion';
import {
  Recycle01Icon,
  Location01Icon,
  SparklesIcon,
  EyeIcon,
  Cancel01Icon,
  Comment01Icon,
  LockKeyIcon,
} from 'hugeicons-react';

interface ListingCardProps {
  listing: any;
  onSelect: (listing: any) => void;
  onCancel?: (id: number) => void;
  onOpenChat?: (listing: any) => void;
}

const STATUS_CONFIG: { [key: string]: { label: string; bg: string; text: string; border: string } } = {
  created: { label: 'Created • Pending Dispatch', bg: 'bg-amber-100 dark:bg-amber-950/60', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-300 dark:border-amber-800' },
  pending: { label: 'Pending Verification', bg: 'bg-amber-100 dark:bg-amber-950/60', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-300 dark:border-amber-800' },
  requested: { label: 'Driver Requested', bg: 'bg-blue-100 dark:bg-blue-950/60', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-300 dark:border-blue-800' },
  scheduled: { label: 'Pickup Scheduled', bg: 'bg-indigo-100 dark:bg-indigo-950/60', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-300 dark:border-indigo-800' },
  in_transit: { label: 'In Transit to Factory', bg: 'bg-purple-100 dark:bg-purple-950/60', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-300 dark:border-purple-800' },
  completed: { label: 'Recycling Completed', bg: 'bg-emerald-100 dark:bg-emerald-950/60', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-300 dark:border-emerald-800' },
  cancelled: { label: 'Cancelled', bg: 'bg-red-100 dark:bg-red-950/60', text: 'text-red-700 dark:text-red-300', border: 'border-red-300 dark:border-red-800' },
};

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  onSelect,
  onCancel,
  onOpenChat,
}) => {
  const statusInfo = STATUS_CONFIG[listing.status] || STATUS_CONFIG.created;
  const categoryName = listing.category?.name || 'Recyclable Waste';
  const ratePerKg = listing.category?.reward_rate_per_kg || 100;
  const weightKg = Number(listing.quantity_kg) || 0;
  const estimatedPoints = Math.round(weightKg * ratePerKg);
  const referenceId = `#LST-${(listing.id || 0).toString().padStart(5, '0')}`;
  const images = listing.images || [];

  const resolveImageUrl = (img: any) => {
    if (!img) return '';
    const src = typeof img === 'string' ? img : (img.url || img.image_url || img.file_path || '');
    if (!src) return '';
    if (src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('http://') || src.startsWith('https://')) {
      return src;
    }
    const rawUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
    const hostBase = rawUrl.replace(/\/api\/v1\/?$/, '');
    return `${hostBase}${src.startsWith('/') ? '' : '/'}${src}`;
  };

  const previewSrc = images.length > 0 ? resolveImageUrl(images[0]) : '';

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm p-5 shadow-xs hover:border-emerald-300 dark:hover:border-emerald-700/60 transition-all flex flex-col justify-between space-y-4"
    >
      <div>
        {/* Top bar: Status & Ref ID */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-sm border ${statusInfo.bg} ${statusInfo.text} ${statusInfo.border}`}
          >
            {statusInfo.label}
          </span>
          <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 font-bold">
            {referenceId}
          </span>
        </div>

        {/* Thumbnail Preview & Category */}
        <div className="flex items-start gap-3 mb-3">
          {previewSrc ? (
            <div className="w-16 h-16 rounded-sm overflow-hidden border border-zinc-200 dark:border-zinc-800 shrink-0 bg-zinc-900">
              <img
                src={previewSrc}
                alt=""
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                  (e.currentTarget.parentElement as HTMLElement).classList.add('hidden');
                }}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-sm bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
              <Recycle01Icon size={24} />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
              {listing.title || 'Untitled Waste Listing'}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
              {categoryName} • {weightKg} KG
            </p>
            <div className="flex items-center gap-1 mt-1 text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
              <SparklesIcon size={12} />
              <span>+{estimatedPoints.toLocaleString()} PTS</span>
            </div>
          </div>
        </div>

        {/* Address & Date info */}
        <div className="space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
          <div className="flex items-center gap-1.5 truncate">
            <Location01Icon size={12} className="text-zinc-400 shrink-0" />
            <span className="truncate">{listing.pickup_address || listing.pickup_city || 'Mumbai, MH'}</span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-sm text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
        >
          <EyeIcon size={14} /> Details
        </button>

        <div className="flex items-center gap-1.5">
          {onOpenChat && (() => {
            const isChatUnlocked = ['scheduled', 'in_transit', 'completed', 'requested'].includes(listing.status?.toLowerCase());
            return (
              <button
                type="button"
                disabled={!isChatUnlocked}
                onClick={() => isChatUnlocked && onOpenChat(listing)}
                className={`p-1.5 rounded-sm transition-colors ${
                  isChatUnlocked
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-emerald-500 cursor-pointer'
                    : 'bg-zinc-100/50 dark:bg-zinc-800/40 text-zinc-400 dark:text-zinc-600 cursor-not-allowed'
                }`}
                title={
                  isChatUnlocked
                    ? 'Open Live Chat'
                    : 'Live chat unlocks once pickup is scheduled with factory or admin'
                }
              >
                {isChatUnlocked ? <Comment01Icon size={14} /> : <LockKeyIcon size={14} className="text-amber-500 shrink-0" />}
              </button>
            );
          })()}

          {['created', 'pending', 'draft'].includes(listing.status?.toLowerCase()) && onCancel && (
            <button
              type="button"
              onClick={() => onCancel(listing.id)}
              className="px-2.5 py-1.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 rounded-sm text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Cancel01Icon size={14} /> Cancel
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
