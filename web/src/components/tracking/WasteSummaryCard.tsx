import React from 'react';
import { Recycle01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface WasteSummaryCardProps {
  pickup: any;
}

export const WasteSummaryCard: React.FC<WasteSummaryCardProps> = ({ pickup }) => {
  const listing = pickup?.waste_listing || pickup?.listing || {};
  const rawCat = listing.category?.name || listing.category || pickup?.category?.name || pickup?.category || 'Recyclable Plastic';
  const categoryName = typeof rawCat === 'string' ? rawCat : (typeof rawCat === 'object' && rawCat !== null ? (rawCat.name || 'Recyclable Plastic') : 'Recyclable Plastic');
  const weightKg = typeof listing.quantity === 'number' ? listing.quantity : (typeof pickup?.quantity === 'number' ? pickup.quantity : 50);

  return (
    <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
        <div className="flex items-center space-x-2">
          <Recycle01Icon size={16} className="text-emerald-500" />
          <h3 className="font-bold text-zinc-900 dark:text-white">Waste Inventory</h3>
        </div>
        <Badge variant="outline" className="text-[9px] border-purple-500/30 text-purple-500">
          +{pickup?.reward_points || 250} PTS
        </Badge>
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-500">{categoryName}</span>
        <span className="font-bold text-emerald-600 dark:text-emerald-400">{weightKg} KG</span>
      </div>
    </Card>
  );
};
