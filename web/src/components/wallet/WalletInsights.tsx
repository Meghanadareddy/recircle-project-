import React from 'react';
import { SparklesIcon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface WalletInsightsProps {
  wallet?: any;
}

export const WalletInsights: React.FC<WalletInsightsProps> = ({ wallet }) => {
  const points = Number(wallet?.points ?? wallet?.reward_points ?? 0);
  const balance = Number(wallet?.balance ?? wallet?.wallet_balance ?? 0);

  const message = (points > 0 || balance > 0)
    ? `You currently have ${points} Eco-Points and ₹${balance.toFixed(2)} available in your wallet. Complete verified waste recycling pickups to earn more cashback!`
    : `No eco-points earned yet. Create your first recycling listing to start earning wallet cash rewards.`;

  return (
    <Card className="p-4 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 rounded-md shadow-xs space-y-2 font-mono text-xs">
      <div className="flex items-center space-x-2 text-emerald-500 font-bold">
        <SparklesIcon size={16} />
        <span>Fintech Wallet Intelligence</span>
      </div>
      <p className="text-zinc-700 dark:text-zinc-300 text-[11px] leading-relaxed">
        {message}
      </p>
    </Card>
  );
};
