import React from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { EmptyPickupState } from './EmptyPickupState';

interface PickupCompactViewProps {
  pickups: any[];
  onResetFilters?: () => void;
}

export const PickupCompactView: React.FC<PickupCompactViewProps> = ({ pickups = [], onResetFilters }) => {
  if (pickups.length === 0) {
    return <EmptyPickupState onResetFilters={onResetFilters} />;
  }

  return (
    <div className="space-y-2 font-mono text-xs">
      {pickups.map((p) => (
        <Card key={p.id} className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs flex items-center justify-between">
          <div className="flex items-center space-x-3 min-w-0">
            <span className="font-bold text-zinc-900 dark:text-white shrink-0">#{p.id}</span>
            <span className="truncate text-zinc-700 dark:text-zinc-300">
              {p.waste_listing?.category?.name || 'Recyclable Material'}
            </span>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <span className="text-[10px] text-zinc-400 font-bold uppercase">{p.status || 'PENDING'}</span>
            <Badge variant="outline" className="text-[9px] border-purple-500/30 text-purple-500">
              +{p.reward_points || 250} PTS
            </Badge>
          </div>
        </Card>
      ))}
    </div>
  );
};
