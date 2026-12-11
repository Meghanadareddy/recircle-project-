import React from 'react';
import {
  Wallet02Icon,
  SparklesIcon,
  Tick02Icon,
} from 'hugeicons-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface RewardBreakdownSheetProps {
  isOpen: boolean;
  onClose: () => void;
  listing: any;
}

export const RewardBreakdownSheet: React.FC<RewardBreakdownSheetProps> = ({
  isOpen,
  onClose,
  listing,
}) => {
  if (!listing) return null;

  const quantityKg = listing?.quantity_kg ?? 0;
  const baseRate = 25; // 25 points per KG
  const basePoints = Math.round(quantityKg * baseRate);
  const bonusMultiplier = 1.0;
  const totalPoints = listing?.estimated_reward_points || basePoints;
  const inrEquivalent = Math.round(totalPoints / 10);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-md bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 p-6 space-y-6 overflow-y-auto">
        <SheetHeader className="space-y-1 text-left p-0">
          <div className="flex items-center space-x-2 text-amber-500">
            <Wallet02Icon size={22} />
            <Badge variant="outline" className="text-[10px] font-mono border-amber-500/30 text-amber-600 dark:text-amber-400">
              OFFICIAL REWARD FORMULA
            </Badge>
          </div>
          <SheetTitle className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">
            Reward Point Calculation Breakdown
          </SheetTitle>
          <SheetDescription className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
            EPA Standardized Rate • Listing #{listing.id}
          </SheetDescription>
        </SheetHeader>

        {/* Total Highlight */}
        <div className="p-4 rounded-md bg-amber-500/10 dark:bg-amber-950/50 border border-amber-500/30 text-center space-y-1">
          <span className="text-[10px] font-mono uppercase text-amber-600 dark:text-amber-400 block font-bold">
            Total Points Output
          </span>
          <p className="text-3xl font-black font-mono text-amber-600 dark:text-amber-400">
            +{totalPoints.toLocaleString()} PTS
          </p>
          <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
            Cash Redemption Value: ₹{inrEquivalent.toLocaleString('en-IN')}
          </p>
        </div>

        {/* Calculation Table */}
        <div className="space-y-3 text-xs font-mono">
          <h4 className="font-bold text-zinc-900 dark:text-white uppercase tracking-wider text-[11px] border-b border-zinc-100 dark:border-zinc-800 pb-1">
            Computation Steps
          </h4>

          <div className="space-y-2">
            <div className="flex justify-between p-2 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-zinc-500">Material Quantity</span>
              <span className="font-bold text-zinc-900 dark:text-white">{quantityKg} KG</span>
            </div>

            <div className="flex justify-between p-2 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-zinc-500">Base Reward Rate</span>
              <span className="font-bold text-zinc-900 dark:text-white">{baseRate} PTS / KG</span>
            </div>

            <div className="flex justify-between p-2 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-zinc-500">Subtotal Points</span>
              <span className="font-bold text-zinc-900 dark:text-white">+{basePoints.toLocaleString()} PTS</span>
            </div>

            <div className="flex justify-between p-2 rounded bg-emerald-500/5 dark:bg-emerald-950/30 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              <span className="flex items-center">
                <SparklesIcon size={12} className="mr-1" /> Category Bonus Multiplier
              </span>
              <span className="font-bold">{bonusMultiplier}x</span>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 space-y-1">
          <span className="font-bold text-zinc-700 dark:text-zinc-300 block flex items-center">
            <Tick02Icon size={12} className="mr-1 text-emerald-500" /> Wallet Credit Rule
          </span>
          <p className="leading-relaxed">
            Points are finalized when the partner factory center completes physical weighing during pickup.
          </p>
        </div>

        <Button onClick={onClose} className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs font-mono">
          Close Breakdown
        </Button>
      </SheetContent>
    </Sheet>
  );
};
