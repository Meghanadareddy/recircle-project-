import React from 'react';
import {
  Notification01Icon,
  UserIcon,
  SparklesIcon,
  Comment01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface NotificationStatsProps {
  notifications: any[];
}

export const NotificationStats: React.FC<NotificationStatsProps> = ({ notifications }) => {
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const pickupCount = notifications.filter((n) => n.category === 'pickup' || n.title?.toLowerCase().includes('pickup')).length;
  const rewardCount = notifications.filter((n) => n.category === 'reward' || n.title?.toLowerCase().includes('reward')).length;

  const kpis = [
    {
      label: 'Unread Alerts',
      value: `${unreadCount} Items`,
      sub: 'Action Required',
      icon: Notification01Icon,
      color: 'text-emerald-500',
    },
    {
      label: 'Pickup Operations',
      value: `${pickupCount} Updates`,
      sub: 'Logistics Timeline Events',
      icon: UserIcon,
      color: 'text-purple-500',
    },
    {
      label: 'Eco Reward Credits',
      value: `${rewardCount} Credits`,
      sub: 'Wallet Escrow Events',
      icon: SparklesIcon,
      color: 'text-amber-500',
    },
    {
      label: 'Active Conversations',
      value: 'Live Channel',
      sub: 'Factory & Driver Direct',
      icon: Comment01Icon,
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
