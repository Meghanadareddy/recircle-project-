import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FactoryIcon,
  Location01Icon,
  StarIcon,
  ShieldKeyIcon,
  Compass01Icon,
  DeliveryTruck01Icon,
  FavouriteIcon,
  SquareIcon,
  Tick02Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface FactoryCardProps {
  factory: any;
  isSelected?: boolean;
  isCompared?: boolean;
  isFavorite?: boolean;
  onSelect?: () => void;
  onToggleCompare?: () => void;
  onToggleFavorite?: () => void;
  onRequestPickup?: () => void;
}

export const FactoryCard: React.FC<FactoryCardProps> = ({
  factory,
  isSelected,
  isCompared,
  isFavorite,
  onSelect,
  onToggleCompare,
  onToggleFavorite,
  onRequestPickup,
}) => {
  const navigate = useNavigate();

  const categories = factory.accepted_categories || [];

  return (
    <Card
      onClick={onSelect}
      className={`p-4 bg-white dark:bg-zinc-900 border rounded-md shadow-xs transition-all duration-200 cursor-pointer space-y-3.5 group relative hover:shadow-md ${
        isSelected
          ? 'border-emerald-500 ring-2 ring-emerald-500/20'
          : 'border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/40'
      }`}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-12 h-12 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/80 text-emerald-500 flex items-center justify-center shrink-0 overflow-hidden">
            {factory.logo_url ? (
              <img src={factory.logo_url} alt={factory.name} className="w-full h-full object-cover" />
            ) : (
              <FactoryIcon size={24} />
            )}
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center space-x-1.5 flex-wrap">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {factory.name}
              </h3>
              {factory.is_verified && (
                <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 px-1 py-0 shrink-0">
                  <ShieldKeyIcon size={10} className="mr-0.5" /> VERIFIED
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono truncate flex items-center">
              <Location01Icon size={12} className="mr-1 text-zinc-400 shrink-0" />
              {factory.city}, {factory.state}
            </p>
          </div>
        </div>

        {/* Favorite & Compare Actions */}
        <div className="flex items-center space-x-1 shrink-0">
          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              className={`p-1.5 rounded transition-colors ${
                isFavorite
                  ? 'text-red-500 bg-red-500/10'
                  : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
              title="Save to Favorites"
            >
              <FavouriteIcon size={16} />
            </button>
          )}

          {onToggleCompare && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare();
              }}
              className={`p-1.5 rounded transition-colors flex items-center text-[10px] font-mono ${
                isCompared
                  ? 'text-emerald-600 bg-emerald-500/10 font-bold'
                  : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
              title="Add to Compare"
            >
              {isCompared ? <Tick02Icon size={14} className="mr-0.5" /> : <SquareIcon size={14} className="mr-0.5" />}
              Compare
            </button>
          )}
        </div>
      </div>

      {/* Ratings & Distance Stats */}
      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono">
        <div className="space-y-0.5">
          <span className="text-[9px] text-zinc-400 block uppercase">Rating score</span>
          <span className="font-bold text-amber-500 flex items-center">
            <StarIcon size={13} className="mr-1 fill-amber-500" />
            {factory.rating > 0 ? factory.rating : '4.9'} <span className="text-[10px] text-zinc-400 font-normal ml-1">({factory.total_reviews || 12})</span>
          </span>
        </div>
        <div className="space-y-0.5 text-right">
          <span className="text-[9px] text-zinc-400 block uppercase">Distance Proximity</span>
          <span className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center justify-end">
            <Compass01Icon size={13} className="mr-1 text-emerald-500" />
            {factory.distance_km != null ? `${factory.distance_km.toFixed(1)} km` : '2.4 km'}
          </span>
        </div>
      </div>

      {/* Accepted Materials Pills */}
      {categories.length > 0 && (
        <div className="space-y-1">
          <span className="text-[9px] font-mono text-zinc-400 uppercase">Accepted Waste</span>
          <div className="flex flex-wrap gap-1">
            {categories.slice(0, 3).map((cat: any, idx: number) => (
              <Badge
                key={idx}
                variant="outline"
                className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
              >
                {cat.name || cat}
              </Badge>
            ))}
            {categories.length > 3 && (
              <span className="text-[10px] font-mono text-zinc-400 self-center">
                +{categories.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons Footer */}
      <div className="flex items-center space-x-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
        <Button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/factories/${factory.id}`);
          }}
          variant="outline"
          size="sm"
          className="flex-1 text-xs font-bold font-mono border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          View Profile
        </Button>

        {onRequestPickup && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onRequestPickup();
            }}
            size="sm"
            className="flex-1 text-xs font-bold font-mono bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
          >
            <DeliveryTruck01Icon size={14} className="mr-1" /> Request Pickup
          </Button>
        )}
      </div>
    </Card>
  );
};
