import React from 'react';
import { motion } from 'framer-motion';
import { EyeIcon, SparklesIcon, Recycle01Icon } from 'hugeicons-react';

interface ListingCompactCardProps {
  listing: any;
  onSelect: (listing: any) => void;
}

export const ListingCompactCard: React.FC<ListingCompactCardProps> = ({ listing, onSelect }) => {
  const categoryName = listing.category?.name || 'Recyclable Waste';
  const weightKg = Number(listing.quantity_kg) || 0;
  const ratePerKg = listing.category?.reward_rate_per_kg || 100;
  const points = Math.round(weightKg * ratePerKg);
  const referenceId = `#LST-${(listing.id || 0).toString().padStart(5, '0')}`;

  return (
    <motion.div
      whileHover={{ scale: 1.005 }}
      onClick={() => onSelect(listing)}
      className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm hover:border-emerald-500/50 transition-all flex items-center justify-between gap-3 cursor-pointer shadow-xs"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-sm bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Recycle01Icon size={16} />
        </div>

        <div className="truncate">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
              {listing.title || 'Untitled Listing'}
            </span>
            <span className="text-[10px] font-mono text-zinc-400 font-bold shrink-0">
              {referenceId}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
            {categoryName} • {weightKg} KG • {listing.pickup_city || 'Mumbai'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <SparklesIcon size={12} />
          +{points} PTS
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(listing);
          }}
          className="p-1.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-emerald-500"
        >
          <EyeIcon size={14} />
        </button>
      </div>
    </motion.div>
  );
};
