import React from 'react';
import { Recycle01Icon, SparklesIcon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface AcceptedWasteGridProps {
  categories?: any[];
}

export const AcceptedWasteGrid: React.FC<AcceptedWasteGridProps> = ({ categories = [] }) => {
  if (!categories || categories.length === 0) {
    return (
      <Card className="p-6 text-center space-y-2 font-mono bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <Recycle01Icon size={24} className="text-emerald-500 mx-auto" />
        <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase">No Accepted Categories Listed</h4>
        <p className="text-xs text-zinc-500">Contact facility directly for custom material inquiries.</p>
      </Card>
    );
  }

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Recycle01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Accepted Waste Categories & Reward Rates ({categories.length})
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
          CERTIFIED RECYCLING
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map((cat: any, idx: number) => {
          const name = typeof cat === 'string'
            ? cat
            : (typeof cat === 'object' && cat !== null
              ? (cat.name || cat.category_name || cat.title || 'Recyclable Material')
              : String(cat || 'Recyclable Material'));
          const pointsPerKg = 25; // 25 PTS/KG standard rate

          return (
            <div
              key={idx}
              className="p-3.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2 font-mono text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-900 dark:text-white truncate">{name}</span>
                <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500 bg-emerald-500/5 px-1 py-0">
                  <CheckmarkCircle02Icon size={10} className="mr-0.5" /> ACCEPTED
                </Badge>
              </div>

              <div className="flex items-baseline justify-between pt-1 border-t border-zinc-200/60 dark:border-zinc-800/60">
                <span className="text-[10px] text-zinc-400 uppercase">Reward Rate</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                  <SparklesIcon size={12} className="mr-1" /> +{pointsPerKg} PTS / KG
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
