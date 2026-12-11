import React from 'react';
import { Award01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { AchievementCard } from './AchievementCard';

interface AchievementGalleryProps {
  achievements?: any[];
  listings?: any[];
  pickups?: any[];
  wallet?: any;
  user?: any;
}

export const AchievementGallery: React.FC<AchievementGalleryProps> = ({
  achievements = [],
  listings = [],
  pickups = [],
  wallet,
  user,
}) => {
  const activeListings = Array.isArray(listings) ? listings.filter((l: any) => !String(l.status || '').toLowerCase().includes('cancel') && !l.deleted_at) : [];
  const totalWasteKg = activeListings.reduce((acc: number, curr: any) => acc + (parseFloat(String(curr?.quantity_kg || 0)) || 0), 0);
  const completedPickups = Array.isArray(pickups) ? pickups.filter((p: any) => p.status === 'completed').length : 0;
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);

  const displayItems = achievements.length > 0 ? achievements : [
    {
      title: 'First Recycling Hero',
      description: 'Completed your first verified waste pickup',
      isUnlocked: activeListings.length > 0 || completedPickups > 0,
    },
    {
      title: '100 KG Club',
      description: 'Recycled over 100 KG of industrial waste',
      isUnlocked: totalWasteKg >= 100,
    },
    {
      title: 'Zero Waste Champion',
      description: 'Achieved 5 consecutive pickup streaks',
      isUnlocked: completedPickups >= 5,
    },
    {
      title: 'Platinum Elite',
      description: 'Reach Platinum tier status',
      isUnlocked: points >= 2000,
    },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Award01Icon size={18} className="text-amber-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Sustainability Achievement Badges
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {displayItems.map((item, idx) => (
          <AchievementCard key={idx} achievement={item} />
        ))}
      </div>
    </Card>
  );
};
