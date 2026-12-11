import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GiftIcon, ArrowRight01Icon, Award01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface RewardsCardProps {
  points?: number;
  tier?: string;
}

export const RewardsCard: React.FC<RewardsCardProps> = ({
  points = 8920,
  tier = 'Gold Recycler',
}) => {
  const navigate = useNavigate();

  // Progress towards next Platinum tier (10,000 points goal)
  const nextTierGoal = 10000;
  const progressPercent = Math.min(100, Math.round((points / nextTierGoal) * 100));

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 relative overflow-hidden">
      {/* Glow Ambient background */}
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/10 dark:bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-md bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400">
            <GiftIcon size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Green Rewards</h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">Rank #14 in Region</p>
          </div>
        </div>

        <Badge className="bg-amber-500 text-white dark:bg-gradient-to-r dark:from-amber-500 dark:to-amber-600 dark:text-zinc-950 font-black text-[10px] font-mono px-2 py-0.5 shadow-xs">
          <Award01Icon size={12} className="mr-1 inline-block" />
          {tier}
        </Badge>
      </div>

      {/* Counter & Progress */}
      <div className="space-y-3 pt-1">
        <div className="flex items-baseline justify-between">
          <div className="space-y-0.5">
            <span className="text-3xl font-black font-mono text-amber-600 dark:text-amber-400 tracking-tight">
              {points.toLocaleString()}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono ml-1.5">PTS</span>
          </div>

          <span className="text-xs text-amber-600 dark:text-amber-400 font-mono font-bold">
            {10000 - points} pts to Platinum
          </span>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
            <span>Gold (8,000)</span>
            <span>Platinum (10,000)</span>
          </div>
        </div>

        {/* Redeem CTA Button */}
        <Button
          onClick={() => navigate('/rewards-wallet')}
          className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-gradient-to-r dark:from-amber-500 dark:to-amber-600 dark:hover:from-amber-400 dark:hover:to-amber-500 dark:text-zinc-950 font-bold text-xs shadow-xs transition-colors cursor-pointer"
        >
          <span>Redeem Points for Cash</span>
          <ArrowRight01Icon size={14} className="ml-1" />
        </Button>
      </div>
    </Card>
  );
};
