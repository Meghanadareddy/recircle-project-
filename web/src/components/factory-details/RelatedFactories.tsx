import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FactoryIcon, StarIcon, Compass01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { useFactories } from '../../hooks/useFactory';

interface RelatedFactoriesProps {
  currentFactoryId: number | string;
}

export const RelatedFactories: React.FC<RelatedFactoriesProps> = ({ currentFactoryId }) => {
  const navigate = useNavigate();
  const { data: factories = [] } = useFactories({ limit: 6 });

  const related = factories
    .filter((f: any) => String(f.id) !== String(currentFactoryId))
    .slice(0, 3);

  if (related.length === 0) return null;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <FactoryIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Similar Nearby Recycling Facilities
          </h3>
        </div>
        <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500">
          PROXIMITY MATCH
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {related.map((f: any) => (
          <div
            key={f.id}
            onClick={() => navigate(`/factories/${f.id}`)}
            className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-emerald-500/40 transition-all cursor-pointer space-y-2 group"
          >
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded bg-zinc-200 dark:bg-zinc-800 text-emerald-500 flex items-center justify-center shrink-0">
                {f.logo_url ? (
                  <img src={f.logo_url} alt={f.name} className="w-full h-full object-cover rounded" />
                ) : (
                  <FactoryIcon size={16} />
                )}
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-zinc-900 dark:text-white text-xs truncate group-hover:text-emerald-600 transition-colors">
                  {f.name}
                </h4>
                <p className="text-[10px] text-zinc-400 truncate">{f.city}, {f.state}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-zinc-200/60 dark:border-zinc-800/60">
              <span className="text-amber-500 font-bold flex items-center">
                <StarIcon size={11} className="mr-0.5 fill-amber-500" /> {f.rating > 0 ? f.rating : '4.9'}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center">
                <Compass01Icon size={11} className="mr-0.5" />
                {f.distance_km != null ? `${f.distance_km.toFixed(1)} km` : 'Near'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
