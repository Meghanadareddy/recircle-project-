import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FactoryIcon, Location01Icon, StarIcon, ShieldKeyIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface FactoryMarkerPopupProps {
  factory: any;
  onRequestPickup?: (factory: any) => void;
}

export const FactoryMarkerPopup: React.FC<FactoryMarkerPopupProps> = ({
  factory,
  onRequestPickup,
}) => {
  const navigate = useNavigate();

  if (!factory) return null;

  const categoryNames = factory.accepted_categories
    ?.map((c: any) => c.name || c)
    .slice(0, 2)
    .join(', ');

  return (
    <div className="p-3 bg-white dark:bg-zinc-950 rounded-md space-y-2 max-w-xs text-xs font-mono">
      <div className="flex items-start space-x-2.5">
        <div className="w-10 h-10 rounded bg-zinc-100 dark:bg-zinc-800 text-emerald-500 flex items-center justify-center shrink-0">
          {factory.logo_url ? (
            <img src={factory.logo_url} alt={factory.name} className="w-full h-full object-cover rounded" />
          ) : (
            <FactoryIcon size={20} />
          )}
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center space-x-1">
            <h4 className="font-bold text-zinc-900 dark:text-white text-xs truncate">
              {factory.name}
            </h4>
            {factory.is_verified && (
              <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400 p-0 px-1">
                <ShieldKeyIcon size={8} className="mr-0.5" /> Verified
              </Badge>
            )}
          </div>
          <p className="text-[10px] text-zinc-500 truncate flex items-center">
            <Location01Icon size={10} className="mr-0.5 text-zinc-400" />
            {factory.city}, {factory.state}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-100 dark:border-zinc-800">
        {factory.rating > 0 && (
          <span className="flex items-center text-amber-500 font-bold">
            <StarIcon size={11} className="mr-0.5 fill-amber-500" /> {factory.rating} ({factory.total_reviews})
          </span>
        )}
        {categoryNames && (
          <span className="truncate max-w-[120px] text-zinc-400">
            {categoryNames}
          </span>
        )}
      </div>

      <div className="flex items-center space-x-1.5 pt-1">
        <Button
          onClick={() => navigate(`/factories/${factory.id}`)}
          variant="outline"
          size="sm"
          className="flex-1 h-7 text-[10px] font-bold font-mono border-zinc-200 dark:border-zinc-800"
        >
          View Profile
        </Button>
        {onRequestPickup && (
          <Button
            onClick={() => onRequestPickup(factory)}
            size="sm"
            className="flex-1 h-7 text-[10px] font-bold font-mono bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            Request Pickup
          </Button>
        )}
      </div>
    </div>
  );
};
