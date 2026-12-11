import React from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { EmptyPickupState } from './EmptyPickupState';

interface PickupGridViewProps {
  pickups: any[];
  onResetFilters?: () => void;
}

export const PickupGridView: React.FC<PickupGridViewProps> = ({ pickups = [], onResetFilters }) => {
  if (pickups.length === 0) {
    return <EmptyPickupState onResetFilters={onResetFilters} />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
      {pickups.map((p) => (
        <Card key={p.id} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-zinc-900 dark:text-white text-xs">PICKUP #{p.id}</span>
            <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500">
              {p.status || 'PENDING'}
            </Badge>
          </div>

          <div className="space-y-1">
            <p className="font-bold text-emerald-600 dark:text-emerald-400">
              {p.waste_listing?.category?.name || 'Recyclable Waste'}
            </p>
            <p className="text-[11px] text-zinc-500">
              Quantity: {p.waste_listing?.quantity || 50} KG
            </p>
          </div>

          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[10px] text-zinc-400">
            <span>Scheduled: {p.scheduled_date || 'Today'}</span>
            <span className="font-bold text-purple-600 dark:text-purple-400">+{p.reward_points || 250} PTS</span>
          </div>
        </Card>
      ))}
    </div>
  );
};
