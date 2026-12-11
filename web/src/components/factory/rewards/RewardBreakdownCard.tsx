import React from 'react';
import { Card } from '../../ui/card';
import { Coins01Icon, ShieldKeyIcon } from 'hugeicons-react';

interface RewardBreakdownCardProps {
  pickup: any;
  verifiedWeight: number;
}

export const RewardBreakdownCard: React.FC<RewardBreakdownCardProps> = ({
  pickup,
  verifiedWeight,
}) => {
  const baseReward = pickup?.estimated_reward || pickup?.reward || 150;
  const initialWeight = pickup?.estimated_weight || pickup?.weight || 25;
  const ratePerKg = Number((baseReward / (initialWeight || 1)).toFixed(2));
  const finalCalculatedReward = Math.round(verifiedWeight * ratePerKg);

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Coins01Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Financial Monetary Settlement Audit
        </h3>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center text-xs">
          <span className="text-zinc-500">Contract Rate / KG:</span>
          <span className="font-bold text-zinc-900 dark:text-white">₹{ratePerKg}</span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="text-zinc-500">Verified Net Weight:</span>
          <span className="font-bold text-zinc-900 dark:text-white">{verifiedWeight} KG</span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="text-zinc-500">Quality Grade Bonus:</span>
          <span className="font-bold text-emerald-500">+ ₹0.00 (Grade A)</span>
        </div>

        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center font-bold text-sm">
          <span className="text-zinc-900 dark:text-white">Total Wallet Credit Release:</span>
          <span className="text-emerald-500 font-black flex items-center">
            <ShieldKeyIcon size={16} className="mr-1 inline" /> ₹{finalCalculatedReward}
          </span>
        </div>
      </div>
    </Card>
  );
};
