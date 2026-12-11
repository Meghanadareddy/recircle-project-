import React from 'react';
import { FactoryIcon, StarIcon, ShieldKeyIcon, Location01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface FactoryCompactCardProps {
  factory: any;
  isSelected?: boolean;
  onSelect?: () => void;
}

export const FactoryCompactCard: React.FC<FactoryCompactCardProps> = ({
  factory,
  isSelected,
  onSelect,
}) => {
  return (
    <Card
      onClick={onSelect}
      className={`p-3 bg-white dark:bg-zinc-900 border rounded-md shadow-xs transition-all duration-200 cursor-pointer flex items-center justify-between text-xs font-mono ${
        isSelected
          ? 'border-emerald-500 ring-2 ring-emerald-500/20'
          : 'border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/40'
      }`}
    >
      <div className="flex items-center space-x-2.5 min-w-0">
        <div className="w-8 h-8 rounded bg-zinc-100 dark:bg-zinc-800 text-emerald-500 flex items-center justify-center shrink-0">
          {factory.logo_url ? (
            <img src={factory.logo_url} alt={factory.name} className="w-full h-full object-cover rounded" />
          ) : (
            <FactoryIcon size={16} />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center space-x-1">
            <h4 className="font-bold text-zinc-900 dark:text-white truncate text-xs">{factory.name}</h4>
            {factory.is_verified && <ShieldKeyIcon size={12} className="text-emerald-500 shrink-0" />}
          </div>
          <span className="text-[10px] text-zinc-500 truncate flex items-center">
            <Location01Icon size={10} className="mr-0.5" /> {factory.city}
          </span>
        </div>
      </div>

      <div className="text-right shrink-0">
        <span className="font-bold text-amber-500 flex items-center justify-end text-xs">
          <StarIcon size={12} className="mr-0.5 fill-amber-500" /> {factory.rating > 0 ? factory.rating : '4.9'}
        </span>
        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-bold">
          {factory.distance_km != null ? `${factory.distance_km.toFixed(1)} km` : '2.4 km'}
        </span>
      </div>
    </Card>
  );
};
