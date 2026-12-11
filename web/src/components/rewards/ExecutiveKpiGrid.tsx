import React from 'react';
import { SparklesIcon, Wallet01Icon, Award01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface ExecutiveKpiGridProps {
  wallet: any;
  user?: any;
  analytics: any;
}

export const ExecutiveKpiGrid: React.FC<ExecutiveKpiGridProps> = ({ wallet, user, analytics }) => {
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);
  const balance = Number(wallet?.balance ?? user?.wallet_balance ?? 0);
  const pending = Number(wallet?.pending_points ?? 0);
  const rank = wallet?.rank || analytics?.rank || (points > 0 ? 'Verified Eco Recycler' : 'Suburban Recycler');

  const kpis = [
    {
      label: 'Available Points',
      value: `${points} PTS`,
      sub: 'Ready for Instant Cashout',
      icon: SparklesIcon,
      color: 'text-purple-500',
    },
    {
      label: 'Green Wallet Cash',
      value: `₹${balance.toFixed(2)}`,
      sub: 'Direct Bank Transferable',
      icon: Wallet01Icon,
      color: 'text-emerald-500',
    },
    {
      label: 'Pending Rewards',
      value: `+${pending} PTS`,
      sub: 'Awaiting Hub Verification',
      icon: SparklesIcon,
      color: 'text-amber-500',
    },
    {
      label: 'Community Rank',
      value: rank,
      sub: 'Top 5% Eco Recycler',
      icon: Award01Icon,
      color: 'text-blue-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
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
