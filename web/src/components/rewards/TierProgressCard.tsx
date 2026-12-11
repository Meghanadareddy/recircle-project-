import React from 'react';
import { CrownIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Progress } from '../ui/progress';

interface TierProgressCardProps {
  wallet: any;
  user?: any;
}

export const TierProgressCard: React.FC<TierProgressCardProps> = ({ wallet, user }) => {
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);

  const getTierInfo = (pts: number) => {
    if (pts >= 5000) return { current: 'DIAMOND', next: 'LEGEND', target: 10000 };
    if (pts >= 2000) return { current: 'PLATINUM', next: 'DIAMOND', target: 5000 };
    if (pts >= 500) return { current: 'GOLD', next: 'PLATINUM', target: 2000 };
    return { current: 'BRONZE', next: 'GOLD', target: 500 };
  };

  const tierInfo = getTierInfo(points);
  const currentTier = wallet?.tier || tierInfo.current;
  const targetPoints = tierInfo.target;
  const progressPercent = Math.min(100, Math.round((points / targetPoints) * 100));

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <CrownIcon size={18} className="text-amber-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Tier Progression & Level Rewards
          </h3>
        </div>
        <span className="font-bold text-amber-500 uppercase">{currentTier} TIER</span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-zinc-500">Next Level: {tierInfo.next} TIER</span>
          <span className="font-bold text-zinc-900 dark:text-white">{points} / {targetPoints} PTS</span>
        </div>
        <Progress value={progressPercent} className="h-2.5 bg-zinc-100 dark:bg-zinc-800" />
        <p className="text-[10px] text-zinc-400">
          Earn {targetPoints - points} more eco-points to unlock Platinum 1.5x Multiplier & Priority Pickups.
        </p>
      </div>
    </Card>
  );
};
