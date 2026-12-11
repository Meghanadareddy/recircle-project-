import React from 'react';
import {
  FilterIcon,
  RefreshIcon,
  ShieldKeyIcon,
  StarIcon,
  Compass01Icon,
  Recycle01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Slider } from '../ui/slider';
import { Badge } from '../ui/badge';
import { useCategories } from '../../hooks/useWaste';

export interface FactoryFilterState {
  categoryId?: number;
  minRating?: number;
  isVerified?: boolean;
  radiusKm: number;
  openNow?: boolean;
}

interface FactoryFilterSidebarProps {
  filters: FactoryFilterState;
  onFilterChange: (filters: FactoryFilterState) => void;
  onReset: () => void;
}

export const FactoryFilterSidebar: React.FC<FactoryFilterSidebarProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const { data: categories = [] } = useCategories();

  const handleCategorySelect = (catId?: number) => {
    onFilterChange({
      ...filters,
      categoryId: filters.categoryId === catId ? undefined : catId,
    });
  };

  const handleRatingSelect = (rating?: number) => {
    onFilterChange({
      ...filters,
      minRating: filters.minRating === rating ? undefined : rating,
    });
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-6">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <FilterIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Search Filters
          </h3>
        </div>
        <Button
          onClick={onReset}
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white text-xs font-mono p-1 h-auto"
        >
          <RefreshIcon size={12} className="mr-1" /> Reset
        </Button>
      </div>

      {/* 1. Distance Radius Slider */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-zinc-500 dark:text-zinc-400 font-bold uppercase text-[10px] flex items-center gap-1">
            <Compass01Icon size={12} className="text-emerald-500" /> Proximity Radius
          </span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {filters.radiusKm} km
          </span>
        </div>
        <Slider
          value={[filters.radiusKm]}
          min={5}
          max={100}
          step={5}
          onValueChange={(val: any) => onFilterChange({ ...filters, radiusKm: Array.isArray(val) ? val[0] : val })}
          className="py-1 cursor-pointer"
        />
        <div className="flex justify-between text-[9px] font-mono text-zinc-400">
          <span>5 km</span>
          <span>25 km</span>
          <span>50 km</span>
          <span>100 km</span>
        </div>
      </div>

      {/* 2. Verification Status Toggle */}
      <div className="flex items-center justify-between p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80">
        <div className="space-y-0.5">
          <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1">
            <ShieldKeyIcon size={14} className="text-emerald-500" /> Verified Only
          </span>
          <p className="text-[10px] text-zinc-500">Only show EPA background-checked centers</p>
        </div>
        <Switch
          checked={!!filters.isVerified}
          onCheckedChange={(checked) => onFilterChange({ ...filters, isVerified: checked })}
        />
      </div>

      {/* 3. Minimum Rating Filter */}
      <div className="space-y-2">
        <span className="text-zinc-500 dark:text-zinc-400 font-mono font-bold uppercase text-[10px] flex items-center gap-1">
          <StarIcon size={12} className="text-amber-500" /> Rating Threshold
        </span>
        <div className="grid grid-cols-3 gap-1.5 font-mono text-xs">
          {[4.0, 4.5, 4.8].map((r) => (
            <button
              key={r}
              onClick={() => handleRatingSelect(r)}
              className={`py-1.5 px-2 rounded border text-center transition-all cursor-pointer ${
                filters.minRating === r
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 font-bold'
                  : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300'
              }`}
            >
              {r}★ +
            </button>
          ))}
        </div>
      </div>

      {/* 4. Accepted Waste Categories */}
      {categories.length > 0 && (
        <div className="space-y-2">
          <span className="text-zinc-500 dark:text-zinc-400 font-mono font-bold uppercase text-[10px] flex items-center gap-1">
            <Recycle01Icon size={12} className="text-emerald-500" /> Accepted Materials
          </span>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {categories.map((cat: any) => {
              const isSelected = filters.categoryId === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`p-2 rounded-md border text-xs font-mono flex items-center justify-between cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold'
                      : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  {isSelected && <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-500 px-1 py-0">ACTIVE</Badge>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};
