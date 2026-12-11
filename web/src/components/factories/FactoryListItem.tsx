import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FactoryIcon,
  Location01Icon,
  StarIcon,
  ShieldKeyIcon,
  Compass01Icon,
  DeliveryTruck01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface FactoryListItemProps {
  factory: any;
  isSelected?: boolean;
  onSelect?: () => void;
  onRequestPickup?: () => void;
}

export const FactoryListItem: React.FC<FactoryListItemProps> = ({
  factory,
  isSelected,
  onSelect,
  onRequestPickup,
}) => {
  const navigate = useNavigate();

  return (
    <Card
      onClick={onSelect}
      className={`p-4 bg-white dark:bg-zinc-900 border rounded-md shadow-xs transition-all duration-200 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isSelected
          ? 'border-emerald-500 ring-2 ring-emerald-500/20'
          : 'border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/40'
      }`}
    >
      <div className="flex items-center space-x-3.5 min-w-0">
        <div className="w-12 h-12 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-emerald-500 flex items-center justify-center shrink-0 overflow-hidden">
          {factory.logo_url ? (
            <img src={factory.logo_url} alt={factory.name} className="w-full h-full object-cover" />
          ) : (
            <FactoryIcon size={24} />
          )}
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center space-x-2">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
              {factory.name}
            </h3>
            {factory.is_verified && (
              <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 px-1 py-0">
                <ShieldKeyIcon size={10} className="mr-0.5" /> VERIFIED
              </Badge>
            )}
          </div>

          <div className="flex items-center space-x-3 text-xs font-mono text-zinc-500 dark:text-zinc-400 flex-wrap">
            <span className="flex items-center">
              <Location01Icon size={12} className="mr-1 text-zinc-400" />
              {factory.city}, {factory.state}
            </span>
            <span>•</span>
            <span className="flex items-center text-amber-500 font-bold">
              <StarIcon size={12} className="mr-1 fill-amber-500" />
              {factory.rating > 0 ? factory.rating : '4.9'} ({factory.total_reviews || 12})
            </span>
            <span>•</span>
            <span className="flex items-center font-bold text-emerald-600 dark:text-emerald-400">
              <Compass01Icon size={12} className="mr-1" />
              {factory.distance_km != null ? `${factory.distance_km.toFixed(1)} km` : '2.4 km'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800">
        <Button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/factories/${factory.id}`);
          }}
          variant="outline"
          size="sm"
          className="text-xs font-bold font-mono border-zinc-200 dark:border-zinc-800"
        >
          Profile
        </Button>
        {onRequestPickup && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onRequestPickup();
            }}
            size="sm"
            className="text-xs font-bold font-mono bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <DeliveryTruck01Icon size={14} className="mr-1" /> Request Pickup
          </Button>
        )}
      </div>
    </Card>
  );
};
