import React from 'react';
import { StarIcon, Tick02Icon, Award01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { useAuthStore } from '../../store/authStore';
import { useMyWasteListings } from '../../hooks/useWaste';
import { usePickups } from '../../hooks/usePickup';

export const Achievements: React.FC = () => {
  const { user } = useAuthStore();
  const { data: listings = [] } = useMyWasteListings();
  const { data: pickups = [] } = usePickups();

  const totalKg = Array.isArray(listings)
    ? listings.reduce((sum: number, item: any) => sum + (parseFloat(String(item?.quantity_kg || 0)) || 0), 0)
    : 0;

  const completedPickups = Array.isArray(pickups)
    ? pickups.filter((p: any) => p.status === 'completed').length
    : 0;

  const points = user?.reward_points || 0;

  const badges = [
    {
      title: 'Eco Starter',
      level: 'Bronze',
      desc: 'Recycled 10+ KG Waste',
      unlocked: totalKg >= 10,
      color: totalKg >= 10 ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-400 dark:border-amber-600/40 dark:bg-amber-950/40' : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-400 opacity-60',
      iconBg: totalKg >= 10 ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-400',
    },
    {
      title: 'Waste Guardian',
      level: 'Silver',
      desc: 'Completed 1+ Pickup',
      unlocked: completedPickups >= 1,
      color: completedPickups >= 1 ? 'border-zinc-300 bg-zinc-100 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200' : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-400 opacity-60',
      iconBg: completedPickups >= 1 ? 'text-zinc-700 dark:text-zinc-300' : 'text-zinc-400',
    },
    {
      title: 'Green Master',
      level: 'Gold',
      desc: 'Earned 50+ Reward Points',
      unlocked: points >= 50,
      color: points >= 50 ? 'border-amber-400/60 bg-amber-400/10 text-amber-800 dark:text-amber-300 dark:border-amber-500/40 dark:bg-amber-500/15' : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-400 opacity-60',
      iconBg: points >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-400',
    },
    {
      title: 'Planet Hero',
      level: 'Platinum',
      desc: 'Reach 1,000 Points',
      unlocked: points >= 1000,
      color: points >= 1000 ? 'border-teal-300 bg-teal-500/10 text-teal-800 dark:text-teal-300 dark:border-teal-500/30 dark:bg-teal-500/10' : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-400 opacity-60',
      iconBg: points >= 1000 ? 'text-teal-600 dark:text-teal-400' : 'text-zinc-400',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-2.5">
        <div className="flex items-center space-x-2">
          <Award01Icon size={18} className="text-amber-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Sustainability Badges & Milestones
          </h3>
        </div>
        <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-mono">
          {unlockedCount} / {badges.length} UNLOCKED
        </Badge>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        {badges.map((b, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-md border text-center space-y-2 relative overflow-hidden transition-all hover:scale-[1.02] ${b.color}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto bg-white dark:bg-zinc-900 border border-current shadow-xs ${b.iconBg}`}>
              {b.unlocked ? <Tick02Icon size={16} /> : <StarIcon size={16} />}
            </div>
            <div>
              <h4 className="text-xs font-bold font-mono tracking-tight">{b.title}</h4>
              <p className="text-[10px] text-zinc-600 dark:text-zinc-400 mt-0.5 font-medium">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
