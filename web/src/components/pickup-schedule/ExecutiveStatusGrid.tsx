import React from 'react';
import {
  Calendar01Icon,
  UserIcon,
  SparklesIcon,
  CheckmarkCircle02Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface ExecutiveStatusGridProps {
  pickup: any;
}

export const ExecutiveStatusGrid: React.FC<ExecutiveStatusGridProps> = ({ pickup }) => {
  const status = (pickup?.status || 'pending').toUpperCase();
  const scheduledDate = pickup?.scheduled_date || 'Today, 2:00 PM';
  const driverName = pickup?.driver_name || pickup?.driver?.name || 'Assigned';
  const reward = pickup?.reward_points || 250;

  const kpis = [
    {
      label: 'Current Status',
      value: status,
      sub: 'Real-Time Dispatch',
      icon: CheckmarkCircle02Icon,
      color: 'text-emerald-500',
    },
    {
      label: 'Scheduled Time',
      value: scheduledDate,
      sub: 'Confirmed Window',
      icon: Calendar01Icon,
      color: 'text-blue-500',
    },
    {
      label: 'Driver Assigned',
      value: driverName,
      sub: 'En Route to Location',
      icon: UserIcon,
      color: 'text-amber-500',
    },
    {
      label: 'Estimated Rewards',
      value: `+${reward} PTS`,
      sub: 'Wallet Credit on Completion',
      icon: SparklesIcon,
      color: 'text-purple-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <Card
            key={idx}
            className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 uppercase font-bold">{kpi.label}</span>
              <Icon size={16} className={kpi.color} />
            </div>
            <p className="text-base sm:text-lg font-black text-zinc-900 dark:text-white tracking-tight truncate">
              {kpi.value}
            </p>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">{kpi.sub}</p>
          </Card>
        );
      })}
    </div>
  );
};
