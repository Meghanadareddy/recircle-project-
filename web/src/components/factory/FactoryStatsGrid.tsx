import React from 'react';
import {
  FactoryIcon,
  UserIcon,
  Coins01Icon,
  Leaf01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface FactoryStatsGridProps {
  analytics: any;
}

export const FactoryStatsGrid: React.FC<FactoryStatsGridProps> = ({ analytics }) => {
  const totalWaste = analytics?.total_waste ?? analytics?.monthly_recycling_volume ?? analytics?.total_volume ?? 0;
  const activePickups = analytics?.active_pickups ?? 0;
  const totalPickups = analytics?.total_pickups ?? (activePickups + (analytics?.completed_pickups ?? 0));
  const revenue = analytics?.revenue ?? analytics?.revenue_summary ?? 0;
  const co2Saved = analytics?.co2_saved ?? analytics?.co2_offset ?? Math.round(totalWaste * 2.45);

  const kpis = [
    {
      label: 'Waste Volume Processed',
      value: `${totalWaste.toLocaleString()} KG`,
      sub: 'Verified Recyclables',
      icon: FactoryIcon,
      color: 'text-emerald-500',
    },
    {
      label: 'Pickup Requests',
      value: `${totalPickups} Total (${activePickups} Active)`,
      sub: 'Processed & In-Transit',
      icon: UserIcon,
      color: 'text-blue-500',
    },
    {
      label: 'Monthly Net Revenue',
      value: `₹${revenue.toLocaleString()}`,
      sub: 'Escrow Settlements Clear',
      icon: Coins01Icon,
      color: 'text-purple-500',
    },
    {
      label: 'Carbon CO₂ Offset',
      value: `${co2Saved.toLocaleString()} KG`,
      sub: 'ESG Environmental Impact',
      icon: Leaf01Icon,
      color: 'text-amber-500',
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
