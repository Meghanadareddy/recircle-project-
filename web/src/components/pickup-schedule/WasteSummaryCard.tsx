import React from 'react';
import { Recycle01Icon, SparklesIcon, WeightScaleIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface WasteSummaryCardProps {
  pickup: any;
}

export const WasteSummaryCard: React.FC<WasteSummaryCardProps> = ({ pickup }) => {
  const listing = pickup?.waste_listing || {};
  const categoryName = listing.category?.name || pickup?.category?.name || 'Recyclable Plastic';
  const weightKg = listing.quantity || pickup?.quantity || 50;
  const rewardPoints = pickup?.reward_points || 250;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Recycle01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Waste Inventory & Materials Summary
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] border-purple-500/30 text-purple-500 bg-purple-500/5">
          <SparklesIcon size={10} className="mr-0.5" /> +{rewardPoints} PTS
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase">Primary Material Category</span>
          <p className="font-bold text-zinc-900 dark:text-white">{categoryName}</p>
        </div>

        <div className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <WeightScaleIcon size={12} /> Total Declared Quantity
          </span>
          <p className="font-bold text-emerald-600 dark:text-emerald-400">{weightKg} KG</p>
        </div>
      </div>
    </Card>
  );
};
