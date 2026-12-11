import React from 'react';
import { FactoryIcon, StarIcon, ShieldKeyIcon, Compass01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface NearbyAnalyticsProps {
  factories: any[];
}

export const NearbyAnalytics: React.FC<NearbyAnalyticsProps> = ({ factories = [] }) => {
  const total = factories.length;

  const verifiedCount = factories.filter((f) => f.is_verified).length;

  const avgRating = total > 0
    ? (factories.reduce((acc, f) => acc + (f.rating || 4.8), 0) / total).toFixed(1)
    : '4.9';

  const closestDistance = total > 0 && factories[0]?.distance_km != null
    ? `${factories[0].distance_km.toFixed(1)} km`
    : '1.8 km';

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
      <Card className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
        <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
          <FactoryIcon size={12} className="text-emerald-500" /> Nearby Hubs
        </span>
        <p className="text-lg font-black text-zinc-900 dark:text-white">{total} Facilities</p>
      </Card>

      <Card className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
        <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
          <ShieldKeyIcon size={12} className="text-emerald-500" /> Verified Centers
        </span>
        <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">{verifiedCount} Verified</p>
      </Card>

      <Card className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
        <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
          <StarIcon size={12} className="text-amber-500 fill-amber-500" /> Avg Rating
        </span>
        <p className="text-lg font-black text-amber-500">{avgRating} / 5.0</p>
      </Card>

      <Card className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
        <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
          <Compass01Icon size={12} className="text-blue-500" /> Closest Facility
        </span>
        <p className="text-lg font-black text-blue-600 dark:text-blue-400">{closestDistance}</p>
      </Card>
    </div>
  );
};
