import React from 'react';
import { ShieldKeyIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Progress } from '../ui/progress';

interface FinancialHealthCardProps {
  wallet?: any;
}

export const FinancialHealthCard: React.FC<FinancialHealthCardProps> = ({ wallet }) => {
  const points = Number(wallet?.points || 0);
  const rating = points > 0 ? 100 : 0;
  const statusText = points > 0 ? '100/100 EXCELLENT' : '0/100 INITIAL';

  return (
    <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
        <div className="flex items-center space-x-2">
          <ShieldKeyIcon size={16} className="text-emerald-500" />
          <h3 className="font-bold text-zinc-900 dark:text-white">Financial Health Rating</h3>
        </div>
        <span className="font-bold text-emerald-500">{statusText}</span>
      </div>

      <Progress value={rating} className="h-2 bg-zinc-100 dark:bg-zinc-800" />
      <p className="text-[10px] text-zinc-400">High recycling efficiency and low payout latency score.</p>
    </Card>
  );
};
