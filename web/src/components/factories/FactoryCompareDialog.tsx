import React from 'react';
import {
  FactoryIcon,
  StarIcon,
  ShieldKeyIcon,
  Compass01Icon,
  Cancel01Icon,
} from 'hugeicons-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface FactoryCompareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  comparedFactories: any[];
  onRemove: (factoryId: number) => void;
}

export const FactoryCompareDialog: React.FC<FactoryCompareDialogProps> = ({
  isOpen,
  onClose,
  comparedFactories,
  onRemove,
}) => {
  if (comparedFactories.length === 0) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 p-6 rounded-md text-xs font-mono space-y-4 max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-emerald-500">
            <FactoryIcon size={20} />
            <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              FACILITY COMPARISON MATRIX
            </Badge>
          </div>
          <DialogTitle className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">
            Compare Recycling Centers ({comparedFactories.length} Selected)
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-500 font-mono">
            Side-by-side technical, distance, and rating evaluation.
          </DialogDescription>
        </DialogHeader>

        {/* Comparison Matrix Table */}
        <div className="grid grid-cols-1 sm:grid-cols-[140px_repeat(auto-fit,minmax(180px,1fr))] gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
          {/* Row Labels (Hidden on mobile) */}
          <div className="hidden sm:space-y-6 pt-12 text-[10px] text-zinc-400 font-bold uppercase">
            <div>City / State</div>
            <div>EPA Verification</div>
            <div>Rating Score</div>
            <div>Distance Radius</div>
            <div>Accepted Categories</div>
          </div>

          {/* Columns per Factory */}
          {comparedFactories.map((f) => (
            <div
              key={f.id}
              className="p-3.5 rounded-md bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-4 relative"
            >
              <button
                onClick={() => onRemove(f.id)}
                className="absolute top-2 right-2 text-zinc-400 hover:text-red-500 p-1 rounded"
                title="Remove"
              >
                <Cancel01Icon size={14} />
              </button>

              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded bg-zinc-200 dark:bg-zinc-800 text-emerald-500 flex items-center justify-center shrink-0">
                  {f.logo_url ? (
                    <img src={f.logo_url} alt={f.name} className="w-full h-full object-cover rounded" />
                  ) : (
                    <FactoryIcon size={16} />
                  )}
                </div>
                <h4 className="font-bold text-zinc-900 dark:text-white text-xs truncate pr-4">{f.name}</h4>
              </div>

              <div className="space-y-3 pt-2 text-xs border-t border-zinc-200/60 dark:border-zinc-800/60">
                <div>
                  <span className="sm:hidden text-[9px] text-zinc-400 block uppercase">Location</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{f.city}, {f.state}</span>
                </div>

                <div>
                  <span className="sm:hidden text-[9px] text-zinc-400 block uppercase">Verification</span>
                  {f.is_verified ? (
                    <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                      <ShieldKeyIcon size={10} className="mr-0.5" /> Certified Hub
                    </Badge>
                  ) : (
                    <span className="text-zinc-400">Standard</span>
                  )}
                </div>

                <div>
                  <span className="sm:hidden text-[9px] text-zinc-400 block uppercase">Rating</span>
                  <span className="font-bold text-amber-500 flex items-center">
                    <StarIcon size={12} className="mr-0.5 fill-amber-500" /> {f.rating > 0 ? f.rating : '4.9'} ({f.total_reviews || 12})
                  </span>
                </div>

                <div>
                  <span className="sm:hidden text-[9px] text-zinc-400 block uppercase">Distance</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                    <Compass01Icon size={12} className="mr-0.5" /> {f.distance_km != null ? `${f.distance_km.toFixed(1)} km` : '2.4 km'}
                  </span>
                </div>

                <div>
                  <span className="sm:hidden text-[9px] text-zinc-400 block uppercase">Accepted Categories</span>
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {(f.accepted_categories || []).map((cat: any, idx: number) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-[9px]">
                        {cat.name || cat}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={onClose} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono">
          Close Comparison Window
        </Button>
      </DialogContent>
    </Dialog>
  );
};
