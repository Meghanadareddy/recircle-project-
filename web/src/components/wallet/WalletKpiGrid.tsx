import React from 'react';
import { Wallet01Icon, SparklesIcon, ArrowUp01Icon, Coins01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface WalletKpiGridProps {
  wallet: any;
}

export const WalletKpiGrid: React.FC<WalletKpiGridProps> = ({ wallet }) => {
  const balance = Number(wallet?.balance ?? wallet?.wallet_balance ?? 0);
  const points = Number(wallet?.points ?? wallet?.reward_points ?? 0);
  const pending = Number(wallet?.pending_points || 0);

  const lifetimeCash = balance > 0 ? balance : points * 0.01;

  const kpis = [
    {
      label: 'Wallet Cash Balance',
      value: `₹${balance.toFixed(2)}`,
      sub: 'Available for Instant Cashout',
      icon: Wallet01Icon,
      color: 'text-emerald-500',
    },
    {
      label: 'Available Eco Points',
      value: `${points} PTS`,
      sub: 'Conversion Rate: 100 PTS = ₹1.00',
      icon: SparklesIcon,
      color: 'text-purple-500',
    },
    {
      label: 'Pending Escrow',
      value: `+${pending} PTS`,
      sub: 'Verifying Pickup Weight',
      icon: Coins01Icon,
      color: 'text-amber-500',
    },
    {
      label: 'Lifetime Earnings',
      value: `₹${lifetimeCash.toFixed(2)}`,
      sub: 'Cumulative Recycled Value',
      icon: ArrowUp01Icon,
      color: 'text-blue-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 font-mono text-xs">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <Card key={idx} className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 uppercase font-bold">{kpi.label}</span>
              <Icon size={14} className={kpi.color} />
            </div>
            <p className="text-base sm:text-lg font-black text-zinc-900 dark:text-white truncate">
              {kpi.value}
            </p>
            <p className="text-[10px] text-zinc-500 truncate">{kpi.sub}</p>
          </Card>
        );
      })}
    </div>
  );
};
