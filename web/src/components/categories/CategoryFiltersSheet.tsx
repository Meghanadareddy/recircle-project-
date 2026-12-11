import React from 'react';
import { FilterIcon, RefreshIcon } from 'hugeicons-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Button } from '../ui/button';

interface CategoryFiltersSheetProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTypes: string[];
  setSelectedTypes: (t: string[]) => void;
  minReward: number;
  setMinReward: (r: number) => void;
  onReset: () => void;
}

export const CategoryFiltersSheet: React.FC<CategoryFiltersSheetProps> = ({
  isOpen,
  onClose,
  selectedTypes,
  setSelectedTypes,
  minReward,
  setMinReward,
  onReset,
}) => {
  const materialTypes = [
    'Plastic',
    'Paper',
    'Metal',
    'Glass',
    'Organic',
    'E-Waste',
    'Textile',
    'Rubber',
  ];

  const handleTypeToggle = (type: string) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:w-[400px] p-6 bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white flex flex-col justify-between overflow-y-auto">
        <div className="space-y-6">
          <SheetHeader className="space-y-1 text-left border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div className="flex items-center space-x-2">
              <FilterIcon size={18} className="text-emerald-500" />
              <SheetTitle className="text-lg font-extrabold text-zinc-900 dark:text-white">
                Filter Waste Categories
              </SheetTitle>
            </div>
            <SheetDescription className="text-xs text-zinc-500 dark:text-zinc-400">
              Refine supported materials by minimum reward rate and material classifications.
            </SheetDescription>
          </SheetHeader>

          {/* 1. Minimum Reward Slider Filter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <label>Minimum Reward Rate</label>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                {minReward} PTS / KG
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="500"
              step="25"
              value={minReward}
              onChange={(e) => setMinReward(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
              <span>0 PTS</span>
              <span>250 PTS</span>
              <span>500 PTS</span>
            </div>
          </div>

          {/* 2. Material Types Checkboxes */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
              Material Classifications
            </label>
            <div className="grid grid-cols-2 gap-2">
              {materialTypes.map((type) => {
                const isChecked = selectedTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleTypeToggle(type)}
                    className={`p-2.5 rounded-md border text-xs font-medium text-left transition-all cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold shadow-xs'
                        : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Availability Flags */}
          <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
              Collection Status
            </label>
            <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="accent-emerald-500 rounded-sm" />
                <span>Verified Local Factory Support</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="accent-emerald-500 rounded-sm" />
                <span>High Eco-Impact Priority</span>
              </label>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
          <Button
            size="sm"
            variant="outline"
            onClick={onReset}
            className="w-1/2 border-zinc-300 dark:border-zinc-700 text-xs font-semibold"
            leftIcon={<RefreshIcon size={14} />}
          >
            Reset
          </Button>

          <Button
            size="sm"
            onClick={onClose}
            className="w-1/2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
          >
            Apply Filters
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
