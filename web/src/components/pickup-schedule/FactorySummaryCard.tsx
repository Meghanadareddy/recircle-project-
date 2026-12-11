import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FactoryIcon, ShieldKeyIcon, StarIcon, Location01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface FactorySummaryCardProps {
  factory: any;
}

export const FactorySummaryCard: React.FC<FactorySummaryCardProps> = ({ factory }) => {
  const navigate = useNavigate();

  if (!factory) return null;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <FactoryIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Assigned Processing Facility Hub
          </h3>
        </div>
        {factory.is_verified && (
          <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-500 bg-emerald-500/5">
            <ShieldKeyIcon size={10} className="mr-0.5" /> VERIFIED HUB
          </Badge>
        )}
      </div>

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-12 h-12 rounded bg-zinc-100 dark:bg-zinc-800 text-emerald-500 flex items-center justify-center shrink-0">
            {factory.logo_url ? (
              <img src={factory.logo_url} alt={factory.name} className="w-full h-full object-cover rounded" />
            ) : (
              <FactoryIcon size={24} />
            )}
          </div>
          <div className="space-y-0.5 min-w-0">
            <h4 className="font-bold text-zinc-900 dark:text-white text-sm truncate">{factory.name}</h4>
            <p className="text-[11px] text-zinc-500 flex items-center truncate">
              <Location01Icon size={12} className="mr-1" /> {factory.city}, {factory.state}
            </p>
          </div>
        </div>

        <div className="text-right shrink-0 space-y-1">
          <span className="text-amber-500 font-bold flex items-center justify-end text-xs">
            <StarIcon size={12} className="mr-0.5 fill-amber-500" /> {factory.rating > 0 ? factory.rating : '4.9'}
          </span>
          <Button
            onClick={() => navigate(`/factories/${factory.id}`)}
            variant="outline"
            size="sm"
            className="h-7 text-[10px] border-zinc-200 dark:border-zinc-800 font-bold"
          >
            View Profile
          </Button>
        </div>
      </div>
    </Card>
  );
};
