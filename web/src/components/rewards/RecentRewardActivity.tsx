import React from 'react';
import { SparklesIcon, ArrowUp01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface RecentRewardActivityProps {
  transactions?: any[];
}

export const RecentRewardActivity: React.FC<RecentRewardActivityProps> = ({ transactions = [] }) => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Recent Reward Activity Stream
        </h3>
      </div>

      {transactions.length === 0 ? (
        <div className="p-6 text-center text-zinc-500 font-mono text-xs">
          No recent reward activity recorded yet. Complete waste pickups to earn eco-points.
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx, idx) => (
            <div key={idx} className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                  {tx.type === 'credit' ? <SparklesIcon size={16} /> : <ArrowUp01Icon size={16} />}
                </div>
                <div>
                  <h4 className="font-bold text-zinc-900 dark:text-white text-xs">{tx.title || tx.description}</h4>
                  <p className="text-[10px] text-zinc-500">{tx.date || 'Timestamp'}</p>
                </div>
              </div>

              <span className={`font-black text-xs ${tx.type === 'credit' ? 'text-emerald-500' : 'text-purple-500'}`}>
                {tx.points || tx.amount}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
