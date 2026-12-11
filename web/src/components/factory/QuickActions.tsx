import React from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';
import {
  UserIcon,
  FactoryIcon,
  Coins01Icon,
} from 'hugeicons-react';

export const QuickActions: React.FC = () => {
  const actions = [
    { label: 'Pickup Dispatch', href: '/pickups', icon: UserIcon, color: 'text-purple-500' },
    { label: 'Processing Stages', href: '/processing', icon: FactoryIcon, color: 'text-blue-500' },
    { label: 'Escrow Settlements', href: '/wallet', icon: Coins01Icon, color: 'text-emerald-500' },
    { label: 'Plant Profile', href: '/profile', icon: UserIcon, color: 'text-amber-500' },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3 font-mono text-xs">
      <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
        Quick Industrial Operations Launcher
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <Link key={idx} to={act.href}>
              <Button
                variant="outline"
                className="w-full h-12 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 font-bold text-xs justify-start px-3 cursor-pointer"
              >
                <Icon size={16} className={`${act.color} mr-2`} />
                <span className="text-zinc-900 dark:text-white">{act.label}</span>
              </Button>
            </Link>
          );
        })}
      </div>
    </Card>
  );
};
