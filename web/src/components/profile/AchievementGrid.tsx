import React from 'react';
import { Award01Icon, Leaf01Icon, CrownIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface AchievementGridProps {
  listings?: any[];
  pickups?: any[];
  wallet?: any;
  user?: any;
}

export const AchievementGrid: React.FC<AchievementGridProps> = ({
  listings = [],
  pickups = [],
  wallet,
  user,
}) => {
  const activeListings = Array.isArray(listings) ? listings.filter((l: any) => !String(l.status || '').toLowerCase().includes('cancel') && !l.deleted_at) : [];
  const totalWasteKg = activeListings.reduce((acc: number, curr: any) => acc + (parseFloat(String(curr?.quantity_kg || 0)) || 0), 0);
  const completedPickups = Array.isArray(pickups) ? pickups.filter((p: any) => p.status === 'completed').length : 0;
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);

  const achievements = [
    {
      title: 'First Recycling Hero',
      description: 'Completed 1st verified pickup',
      icon: Award01Icon,
      color: 'text-amber-500',
      status: (activeListings.length > 0 || completedPickups > 0) ? 'UNLOCKED' : 'LOCKED',
    },
    {
      title: '100 KG Eco Club',
      description: 'Recycled over 100 KG waste',
      icon: Leaf01Icon,
      color: 'text-emerald-500',
      status: totalWasteKg >= 100 ? 'UNLOCKED' : 'IN PROGRESS',
    },
    {
      title: 'Platinum Contributor',
      description: 'Reach Platinum tier status',
      icon: CrownIcon,
      color: 'text-purple-500',
      status: points >= 2000 ? 'UNLOCKED' : 'IN PROGRESS',
    },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Award01Icon size={18} className="text-amber-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          SaaS Badges & Achievement Showcase
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {achievements.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="p-3.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-2">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center">
                  <Icon size={18} className={item.color} />
                </div>
                <Badge variant="outline" className={`text-[8px] px-1.5 py-0 ${item.status === 'UNLOCKED' ? 'border-emerald-500/40 text-emerald-500' : 'border-amber-500/40 text-amber-500'}`}>
                  {item.status}
                </Badge>
              </div>
              <h4 className="font-bold text-zinc-900 dark:text-white text-xs">{item.title}</h4>
              <p className="text-[10px] text-zinc-500">{item.description}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
