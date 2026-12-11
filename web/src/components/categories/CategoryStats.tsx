import React from 'react';
import { CleanIcon, GiftIcon, Analytics01Icon, ShieldKeyIcon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface CategoryStatsProps {
  totalCount?: number;
}

export const CategoryStats: React.FC<CategoryStatsProps> = ({ totalCount = 12 }) => {
  const stats = [
    {
      title: 'Total Categories',
      value: totalCount,
      subtitle: 'Verified Material Classes',
      icon: <CleanIcon size={20} className="text-emerald-500" />,
      color: 'from-emerald-500/20 to-emerald-500/5',
    },
    {
      title: 'Available Rewards',
      value: 'Up to 500 PTS/KG',
      subtitle: 'Instant Wallet Earnings',
      icon: <GiftIcon size={20} className="text-amber-500" />,
      color: 'from-amber-500/20 to-amber-500/5',
    },
    {
      title: 'Most Popular',
      value: 'PET Plastics & Paper',
      subtitle: '45% Total Volume',
      icon: <Analytics01Icon size={20} className="text-teal-500" />,
      color: 'from-teal-500/20 to-teal-500/5',
    },
    {
      title: 'Verified Standard',
      value: '100% Verified',
      subtitle: 'ISO 14001 Compliant',
      icon: <ShieldKeyIcon size={20} className="text-blue-500" />,
      color: 'from-blue-500/20 to-blue-500/5',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item, idx) => (
        <Card
          key={idx}
          className="relative overflow-hidden p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-2 group"
        >
          <div className={`absolute -right-8 -top-8 w-24 h-24 bg-gradient-to-br ${item.color} rounded-full blur-xl group-hover:scale-125 transition-transform duration-500 pointer-events-none`} />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 font-mono tracking-wide uppercase">
              {item.title}
            </span>
            <div className="p-2 rounded-md bg-zinc-100 dark:bg-zinc-800">
              {item.icon}
            </div>
          </div>
          <div>
            <h3 className="text-xl font-black font-mono text-zinc-900 dark:text-white">
              {item.value}
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {item.subtitle}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
};
