import React from 'react';
import {
  Wallet01Icon,
  SparklesIcon,
  Leaf01Icon,
  UserIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface ProfileStatsGridProps {
  user: any;
  wallet?: any;
  listings?: any[];
  pickups?: any[];
}

export const ProfileStatsGrid: React.FC<ProfileStatsGridProps> = ({ user, wallet, listings = [], pickups = [] }) => {
  const activeListings = Array.isArray(listings) ? listings.filter((l: any) => !String(l.status || '').toLowerCase().includes('cancel') && !l.deleted_at) : [];
  const totalWasteKg = activeListings.reduce((acc: number, curr: any) => acc + (parseFloat(String(curr?.quantity_kg || 0)) || 0), 0);
  
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);
  const balance = Number(wallet?.balance ?? (points * 0.01));
  const completedPickupsCount = Array.isArray(pickups) ? pickups.filter((p: any) => p.status === 'completed').length : 0;

  const kpis = [
    {
      label: 'Lifetime Recycling Output',
      value: `${totalWasteKg.toFixed(1)} KG`,
      sub: 'Verified Recycled Material',
      icon: Leaf01Icon,
      color: 'text-emerald-500',
    },
    {
      label: 'Eco Wallet Balance',
      value: `₹${balance.toFixed(2)}`,
      sub: 'Available for Instant Cashout',
      icon: Wallet01Icon,
      color: 'text-purple-500',
    },
    {
      label: 'Total Eco-Points',
      value: `${points.toLocaleString()} PTS`,
      sub: 'Tier Multiplier Active',
      icon: SparklesIcon,
      color: 'text-amber-500',
    },
    {
      label: 'Completed Pickups',
      value: `${completedPickupsCount} Requests`,
      sub: 'Verified Plant Fulfillment',
      icon: UserIcon,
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
