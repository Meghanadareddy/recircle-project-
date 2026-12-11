import React from 'react';
import { Card } from '../../ui/card';
import {
  Coins01Icon,
  PackageIcon,
  ShieldKeyIcon,
  UserIcon,
} from 'hugeicons-react';

interface ExecutiveStatsGridProps {
  analytics: any;
}

export const ExecutiveStatsGrid: React.FC<ExecutiveStatsGridProps> = ({ analytics }) => {
  const totalWaste = analytics?.total_waste ?? 0;
  const processedToday = analytics?.processed_today ?? 0;
  const revenue = analytics?.revenue ?? 0;
  const rewardsPaid = analytics?.rewards_paid ?? 0;
  const co2Saved = analytics?.co2_saved ?? 0;
  const machineUtil = analytics?.machine_utilization ?? 100;
  const activePickups = analytics?.active_pickups ?? 0;

  const stats = [
    { title: 'Gross Revenue Today', value: `₹${revenue}`, icon: Coins01Icon, color: 'text-emerald-500' },
    { title: 'Total Waste Collected', value: `${totalWaste} KG`, icon: PackageIcon, color: 'text-blue-500' },
    { title: 'Today Processing Lot', value: `${processedToday} KG`, icon: ShieldKeyIcon, color: 'text-purple-500' },
    { title: 'Rewards Disbursed', value: `₹${rewardsPaid}`, icon: Coins01Icon, color: 'text-amber-500' },
    { title: 'CO2 Carbon Offset', value: `${co2Saved} KG`, icon: ShieldKeyIcon, color: 'text-emerald-400' },
    { title: 'Machine Utilization', value: `${machineUtil}%`, icon: UserIcon, color: 'text-cyan-500' },
    { title: 'Active Pickup Stream', value: `${activePickups} Requests`, icon: UserIcon, color: 'text-indigo-500' },
    { title: 'Facility SLA Rate', value: '98.5% Grade A', icon: ShieldKeyIcon, color: 'text-emerald-500' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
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
