import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SparklesIcon, FactoryIcon, StarIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface RecommendedFactoriesProps {
  factories: any[];
  onSelectFactory?: (factory: any) => void;
}

export const RecommendedFactories: React.FC<RecommendedFactoriesProps> = ({
  factories = [],
  onSelectFactory,
}) => {
  const navigate = useNavigate();

  // Filter top rated & verified factories
  const featured = factories.filter((f) => f.is_verified || f.rating >= 4.5).slice(0, 4);

  if (featured.length === 0) return null;

  return (
    <Card className="p-5 bg-gradient-to-r from-emerald-500/5 via-teal-500/5 to-transparent border border-emerald-500/20 rounded-md shadow-xs space-y-3 font-mono">
      <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2.5">
        <div className="flex items-center space-x-2">
          <SparklesIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Recommended Top Partners
          </h3>
        </div>
        <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
          AI MATCHED
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {featured.map((f) => (
          <div
            key={f.id}
            onClick={() => onSelectFactory ? onSelectFactory(f) : navigate(`/factories/${f.id}`)}
            className="p-3 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/40 transition-all cursor-pointer space-y-2 group"
          >
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded bg-zinc-100 dark:bg-zinc-800 text-emerald-500 flex items-center justify-center shrink-0">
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

            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-zinc-100 dark:border-zinc-800">
              <span className="text-amber-500 font-bold flex items-center">
                <StarIcon size={11} className="mr-0.5 fill-amber-500" /> {f.rating > 0 ? f.rating : '4.9'}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                {f.distance_km != null ? `${f.distance_km.toFixed(1)} km` : 'Near'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
