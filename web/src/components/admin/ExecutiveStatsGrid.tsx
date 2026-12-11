import React from 'react';
import { Card } from '../ui/card';
import {
  UserIcon,
  FactoryIcon,
  PackageIcon,
  Coins01Icon,
  ShieldKeyIcon,
} from 'hugeicons-react';

interface ExecutiveStatsGridProps {
  data: any;
}

export const ExecutiveStatsGrid: React.FC<ExecutiveStatsGridProps> = ({ data }) => {
  const users = (data?.users?.total ?? data?.total_users ?? 0).toLocaleString();
  const factories = (data?.factories?.total ?? data?.total_factories ?? 0).toLocaleString();
  const activePickups = (data?.pickups?.active ?? data?.active_pickups ?? 0).toLocaleString();
  const revenueNum = data?.finance?.revenue ?? data?.total_revenue ?? 0;
  const rewardsNum = data?.finance?.rewards ?? data?.total_rewards ?? 0;
  const co2Num = data?.sustainability?.co2_saved ?? data?.co2_offset ?? 0;

  const formattedRevenue = typeof revenueNum === 'number' ? revenueNum.toLocaleString('en-IN') : revenueNum;
  const formattedRewards = typeof rewardsNum === 'number' ? rewardsNum.toLocaleString('en-IN') : rewardsNum;
  const formattedCo2 = typeof co2Num === 'number' ? co2Num.toLocaleString() : co2Num;

  const stats = [
    { title: 'Total Registered Users', value: `${users}`, icon: UserIcon, color: 'text-emerald-500' },
    { title: 'Verified Factories', value: `${factories}`, icon: FactoryIcon, color: 'text-blue-500' },
    { title: 'Active Pickup Stream', value: `${activePickups}`, icon: PackageIcon, color: 'text-purple-500' },
    { title: 'Total Platform Revenue', value: `₹${formattedRevenue}`, icon: Coins01Icon, color: 'text-emerald-400' },
    { title: 'Wallet Escrow Rewards', value: `₹${formattedRewards}`, icon: Coins01Icon, color: 'text-amber-500' },
    { title: 'CO2 Carbon Offset', value: `${formattedCo2} KG`, icon: ShieldKeyIcon, color: 'text-cyan-500' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
      {stats.map((st, idx) => {
        const Icon = st.icon;
        return (
          <Card key={idx} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 uppercase font-bold">{st.title}</span>
              <Icon size={16} className={st.color} />
            </div>
            <div className="text-xl font-black text-zinc-900 dark:text-white">{st.value}</div>
          </Card>
        );
      })}
    </div>
  );
};
