import React from 'react';
import { FactoryIcon, Location01Icon, StarIcon, ShieldKeyIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

interface SearchSuggestionsProps {
  suggestions: any[];
  isLoading?: boolean;
  selectedIndex: number;
  onSelect: (item: any) => void;
}

export const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  suggestions,
  isLoading,
  selectedIndex,
  onSelect,
}) => {
  if (isLoading) {
    return (
      <div className="p-4 text-center text-xs font-mono text-zinc-500 space-y-2">
        <div className="animate-spin w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto" />
        <span>Searching recycling centers...</span>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <div className="p-4 text-center text-xs font-mono text-zinc-400">
        No matching recycling facilities found.
      </div>
    );
  }

  return (
    <div className="py-1 max-h-80 overflow-y-auto font-mono text-xs divide-y divide-zinc-100 dark:divide-zinc-800">
      {suggestions.map((item, idx) => {
        const isSelected = idx === selectedIndex;
        const categoriesStr = item.accepted_categories
          ?.map((c: any) => c.name || c)
          .slice(0, 3)
          .join(' • ') || 'Recyclables';

        return (
          <div
            key={item.id}
            onClick={() => onSelect(item)}
            className={`p-3 flex items-center justify-between cursor-pointer transition-colors ${
              isSelected
                ? 'bg-emerald-500/10 text-emerald-900 dark:text-emerald-300 font-bold'
                : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/60 text-zinc-800 dark:text-zinc-200'
            }`}
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-8 h-8 rounded-md bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-emerald-500 shrink-0">
                {item.logo_url ? (
                  <img src={item.logo_url} alt={item.name} className="w-full h-full object-cover rounded-md" />
                ) : (
                  <FactoryIcon size={16} />
                )}
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="font-bold truncate">{item.name}</span>
                  {item.is_verified && (
                    <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400 px-1 py-0">
                      <ShieldKeyIcon size={10} className="mr-0.5" /> Verified
                    </Badge>
                  )}
                </div>
                <div className="flex items-center space-x-2 text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  <span className="flex items-center">
                    <Location01Icon size={10} className="mr-0.5" /> {item.city}, {item.state}
                  </span>
                  <span>•</span>
                  <span>{categoriesStr}</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0 font-mono text-[11px]">
              {item.rating > 0 && (
                <span className="flex items-center text-amber-500 font-bold">
                  <StarIcon size={12} className="mr-0.5 fill-amber-500" /> {item.rating}
                </span>
              )}
              {item.distance_km != null && (
                <span className="text-zinc-400 block text-[10px]">
                  {item.distance_km.toFixed(1)} km
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
