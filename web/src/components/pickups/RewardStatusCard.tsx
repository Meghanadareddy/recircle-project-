import React from 'react';
import { SparklesIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

interface RewardStatusCardProps {
  points?: number;
  status?: string;
}

export const RewardStatusCard: React.FC<RewardStatusCardProps> = ({
  points = 0,
  status = 'pending',
}) => {
  const isCredited = status?.toLowerCase() === 'completed';

  return (
    <div className="p-3 rounded-md bg-purple-500/5 dark:bg-purple-950/30 border border-purple-500/20 flex items-center justify-between font-mono text-xs">
      <div className="flex items-center space-x-2">
        <SparklesIcon size={16} className="text-purple-500" />
        <span className="text-zinc-700 dark:text-zinc-300 font-medium">Estimated Reward</span>
      </div>

      <div className="flex items-center space-x-2">
        <span className="font-black text-purple-600 dark:text-purple-400">+{points} PTS</span>
        {isCredited ? (
          <Badge className="bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 text-[9px] px-1 py-0">
            CREDITED
          </Badge>
        ) : (
          <Badge variant="outline" className="text-[9px] border-amber-500/30 text-amber-500 px-1 py-0">
            PENDING
          </Badge>
        )}
      </div>
    </div>
  );
};
