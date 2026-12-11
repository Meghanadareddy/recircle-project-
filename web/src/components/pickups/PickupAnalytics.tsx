import React from 'react';
import {
  DeliveryTruck01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  SparklesIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface PickupAnalyticsProps {
  pickups: any[];
}

export const PickupAnalytics: React.FC<PickupAnalyticsProps> = ({ pickups = [] }) => {
  const activeCount = pickups.filter((p) =>
    ['pending', 'accepted', 'scheduled', 'driver_assigned', 'in_transit', 'collected', 'processing'].includes(p.status?.toLowerCase())
  ).length;

  const completedCount = pickups.filter((p) => p.status?.toLowerCase() === 'completed').length;
  const inTransitCount = pickups.filter((p) =>
    ['driver_assigned', 'in_transit'].includes(p.status?.toLowerCase())
  ).length;

  const totalPoints = pickups.reduce((acc, p) => acc + (p.reward_points || 250), 0);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
      <Card className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
        <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
          <Clock01Icon size={12} className="text-blue-500" /> Active Operations
        </span>
        <p className="text-lg font-black text-blue-600 dark:text-blue-400">{activeCount} In Progress</p>
      </Card>

      <Card className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
        <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
          <DeliveryTruck01Icon size={12} className="text-amber-500" /> In Transit
        </span>
        <p className="text-lg font-black text-amber-500">{inTransitCount} En Route</p>
      </Card>

      <Card className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
        <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
          <CheckmarkCircle02Icon size={12} className="text-emerald-500" /> Completed
        </span>
        <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">{completedCount} Recycled</p>
      </Card>

      <Card className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
        <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
          <SparklesIcon size={12} className="text-purple-500" /> Total Rewards
        </span>
        <p className="text-lg font-black text-purple-600 dark:text-purple-400">+{totalPoints.toLocaleString()} PTS</p>
      </Card>
    </div>
  );
};
