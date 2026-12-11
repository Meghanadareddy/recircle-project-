import React from 'react';
import {
  CleanIcon,
  WeightScaleIcon,
  Wallet02Icon,
  Location01Icon,
  Calendar01Icon,
  FactoryIcon,
  UserCircleIcon,
  ShieldKeyIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface WasteOverviewCardProps {
  listing: any;
  pickup?: any;
  onFactoryClick?: () => void;
  onDriverClick?: () => void;
  onRewardClick?: () => void;
}

export const WasteOverviewCard: React.FC<WasteOverviewCardProps> = ({
  listing,
  pickup,
  onFactoryClick,
  onDriverClick,
  onRewardClick,
}) => {
  const quantity = listing?.quantity_kg ?? 0;
  const unit = listing?.quantity_unit || 'KG';
  const categoryName = listing?.category?.name || listing?.category_name || 'Recyclable Material';
  const rewardEst = listing?.estimated_reward_points || Math.round(quantity * 25);
  const preferredTime = listing?.preferred_pickup_time || listing?.preferred_time || 'Flexible (09:00 AM - 05:00 PM)';
  const fullAddress = [
    listing?.pickup_address,
    listing?.pickup_city,
    listing?.pickup_state,
    listing?.pickup_pincode,
  ]
    .filter(Boolean)
    .join(', ') || 'Address Provided on Request';

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
          <CleanIcon size={18} className="text-emerald-500" />
          Executive Overview
        </h3>
        <span className="inline-flex items-center text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <ShieldKeyIcon size={12} className="mr-1" /> VERIFIED LISTING
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        {/* Quantity Weight */}
        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-1">
          <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
            <WeightScaleIcon size={12} /> Estimated Quantity
          </span>
          <p className="text-lg font-black font-mono text-zinc-900 dark:text-white">
            {quantity} <span className="text-xs font-normal text-zinc-500">{unit}</span>
          </p>
        </div>

        {/* Reward Estimate */}
        <div
          onClick={onRewardClick}
          className="p-3 rounded-md bg-emerald-500/5 dark:bg-emerald-950/40 border border-emerald-500/20 space-y-1 cursor-pointer hover:border-emerald-500/40 transition-colors"
        >
          <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Wallet02Icon size={12} /> Reward Estimate
            </span>
            <span className="underline">Formula &gt;</span>
          </span>
          <p className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">
            +{rewardEst.toLocaleString()} <span className="text-xs font-normal opacity-80">PTS</span>
          </p>
        </div>

        {/* Material Category */}
        <div className="space-y-0.5">
          <span className="text-[10px] font-mono text-zinc-400 uppercase">Material Category</span>
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">{categoryName}</p>
        </div>

        {/* Preferred Pickup Slot */}
        <div className="space-y-0.5">
          <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
            <Calendar01Icon size={12} /> Preferred Time Window
          </span>
          <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">{preferredTime}</p>
        </div>

        {/* Pickup Address */}
        <div className="sm:col-span-2 space-y-0.5 pt-1 border-t border-zinc-100 dark:border-zinc-800">
          <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
            <Location01Icon size={12} /> Pickup Address
          </span>
          <p className="font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed">{fullAddress}</p>
        </div>

        {/* Current Factory Partner */}
        {pickup?.factory && (
          <div
            onClick={onFactoryClick}
            className="space-y-0.5 p-2 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 cursor-pointer hover:border-emerald-500/30 transition-colors"
          >
            <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
              <FactoryIcon size={12} className="text-emerald-500" /> Assigned Factory Center
            </span>
            <p className="font-bold text-emerald-600 dark:text-emerald-400 truncate">{pickup.factory.name}</p>
          </div>
        )}

        {/* Current Driver */}
        {pickup?.driver_name && (
          <div
            onClick={onDriverClick}
            className="space-y-0.5 p-2 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 cursor-pointer hover:border-emerald-500/30 transition-colors"
          >
            <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
              <UserCircleIcon size={12} className="text-blue-500" /> Logistics Driver
            </span>
            <p className="font-bold text-blue-600 dark:text-blue-400 truncate">{pickup.driver_name}</p>
          </div>
        )}
      </div>
    </Card>
  );
};
