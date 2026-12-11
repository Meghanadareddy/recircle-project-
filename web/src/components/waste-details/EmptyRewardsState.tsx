import React from 'react';
import { GiftIcon } from 'hugeicons-react';

export const EmptyRewardsState: React.FC = () => {
  return (
    <div className="p-6 rounded-md bg-amber-500/5 border border-dashed border-amber-500/20 text-center space-y-2">
      <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
        <GiftIcon size={20} />
      </div>
      <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono uppercase tracking-wide">
        No Rewards Credited Yet
      </h4>
      <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto">
        Green wallet points and carbon reduction metrics will be calculated and credited after successful pickup completion.
      </p>
    </div>
  );
};
