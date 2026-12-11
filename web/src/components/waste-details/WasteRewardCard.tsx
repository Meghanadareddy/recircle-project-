import React from 'react';
import {
  Wallet02Icon,
  Leaf01Icon,
  Globe02Icon,
  FireIcon,
  SparklesIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { EmptyRewardsState } from './EmptyRewardsState';

interface WasteRewardCardProps {
  listing: any;
  onOpenBreakdown?: () => void;
}

export const WasteRewardCard: React.FC<WasteRewardCardProps> = ({ listing, onOpenBreakdown }) => {
  const isCompleted = listing?.status?.toLowerCase() === 'completed';
  const quantityKg = listing?.quantity_kg ?? 0;

  const estimatedPoints = listing?.estimated_reward_points || Math.round(quantityKg * 25);
  const earnedPoints = isCompleted ? estimatedPoints : 0;
  const cashValueINR = Math.round(earnedPoints / 10);

  // Environmental Metrics (Calculated dynamically from material weight)
  const co2ReducedKg = Math.round(quantityKg * 1.5);
  const treesSaved = Math.round(quantityKg * 0.015);
  const landfillSavedM3 = Math.round(quantityKg * 0.004 * 10) / 10;

  if (quantityKg === 0) {
    return <EmptyRewardsState />;
  }

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Wallet02Icon size={18} className="text-amber-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Rewards & Environmental Impact
          </h3>
        </div>
        {onOpenBreakdown && (
          <button
            onClick={onOpenBreakdown}
            className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
          >
            Formula Breakdown &gt;
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Rewards Box */}
        <div className="p-4 rounded-md bg-amber-500/5 dark:bg-amber-950/40 border border-amber-500/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <SparklesIcon size={12} /> Green Points Credit
            </span>
            <Badge variant="outline" className="text-[9px] font-mono border-amber-500/30 text-amber-600 dark:text-amber-400">
              {isCompleted ? 'CREDITED' : 'ESTIMATED'}
            </Badge>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400">
              +{estimatedPoints.toLocaleString()}
            </span>
            <span className="text-xs font-mono text-amber-700 dark:text-amber-300">PTS</span>
            <span className="text-xs text-zinc-400 font-mono">
              (₹{cashValueINR.toLocaleString('en-IN')})
            </span>
          </div>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
            {isCompleted
              ? 'Points successfully credited to your Green Rewards Wallet.'
              : 'Points will be credited automatically upon factory verification & pickup completion.'}
          </p>
        </div>

        {/* Environmental Impact Grid */}
        <div className="grid grid-cols-3 gap-2">
          {/* CO2 Reduced */}
          <div className="p-2.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center space-y-1">
            <Globe02Icon size={16} className="text-emerald-500 mx-auto" />
            <span className="text-[9px] font-mono text-zinc-400 block uppercase">CO₂ Saved</span>
            <p className="text-sm font-black font-mono text-zinc-900 dark:text-white">{co2ReducedKg} kg</p>
          </div>

          {/* Trees Offset */}
          <div className="p-2.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center space-y-1">
            <Leaf01Icon size={16} className="text-teal-500 mx-auto" />
            <span className="text-[9px] font-mono text-zinc-400 block uppercase">Trees</span>
            <p className="text-sm font-black font-mono text-zinc-900 dark:text-white">{treesSaved}</p>
          </div>

          {/* Landfill Saved */}
          <div className="p-2.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center space-y-1">
            <FireIcon size={16} className="text-blue-500 mx-auto" />
            <span className="text-[9px] font-mono text-zinc-400 block uppercase">Landfill</span>
            <p className="text-sm font-black font-mono text-zinc-900 dark:text-white">{landfillSavedM3} m³</p>
          </div>
        </div>
      </div>
    </Card>
  );
};
