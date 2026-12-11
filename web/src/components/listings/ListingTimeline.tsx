import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckmarkCircle02Icon,
  Clock01Icon,
  SparklesIcon,
  EyeIcon,
} from 'hugeicons-react';

interface ListingTimelineProps {
  listings: any[];
  onSelectListing: (listing: any) => void;
}

export const ListingTimeline: React.FC<ListingTimelineProps> = ({
  listings,
  onSelectListing,
}) => {
  return (
    <div className="relative pl-9 space-y-4 before:absolute before:left-[15px] before:top-4 before:bottom-4 before:w-[2px] before:bg-zinc-200 dark:before:bg-zinc-800">
      {listings.map((listing, index) => {
        const categoryName = listing.category?.name || 'Recyclable Waste';
        const weightKg = Number(listing.quantity_kg) || 0;
        const ratePerKg = listing.category?.reward_rate_per_kg || 100;
        const points = Math.round(weightKg * ratePerKg);
        const referenceId = `#LST-${(listing.id || 0).toString().padStart(5, '0')}`;
        const isCompleted = listing.status === 'completed';

        return (
          <motion.div
            key={listing.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.04 }}
            className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm p-4 shadow-xs hover:border-emerald-500/50 transition-all"
          >
            {/* Precision Timeline Icon Node */}
            <div
              className={`absolute -left-[32px] top-4 w-6 h-6 rounded-sm border flex items-center justify-center text-white font-mono text-[10px] shadow-xs shrink-0 ${
                isCompleted
                  ? 'bg-emerald-500 border-emerald-600'
                  : listing.status === 'in_transit'
                  ? 'bg-purple-500 border-purple-600'
                  : listing.status === 'scheduled'
                  ? 'bg-blue-500 border-blue-600'
                  : 'bg-amber-500 border-amber-600'
              }`}
            >
              {isCompleted ? <CheckmarkCircle02Icon size={14} /> : <Clock01Icon size={14} />}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white">
                    {listing.title || 'Untitled Waste Listing'}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400 font-bold">{referenceId}</span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  {categoryName} • {weightKg} KG • Status:{' '}
                  <span className="font-mono font-bold uppercase text-[10px] px-1.5 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-emerald-600 dark:text-emerald-400">
                    {listing.status}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <SparklesIcon size={14} /> +{points.toLocaleString()} PTS
                </span>

                <button
                  type="button"
                  onClick={() => onSelectListing(listing)}
                  className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-sm text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <EyeIcon size={14} /> Details
                </button>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
