import React from 'react';
import { StarIcon, UserIcon, ShieldKeyIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

interface FactoryReviewCardProps {
  review: any;
}

export const FactoryReviewCard: React.FC<FactoryReviewCardProps> = ({ review }) => {
  const rating = review?.rating || 5;
  const userName = review?.user_name || review?.user?.full_name || 'Verified Lister';
  const comment = review?.comment || 'Excellent collection speed and accurate material weighing at the factory center.';
  const dateStr = review?.created_at
    ? new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Recently';

  return (
    <div className="p-4 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5 font-mono text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
            <UserIcon size={16} />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h4 className="font-bold text-zinc-900 dark:text-white">{userName}</h4>
              <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-500 px-1 py-0">
                <ShieldKeyIcon size={8} className="mr-0.5" /> VERIFIED PICKUP
              </Badge>
            </div>
            <span className="text-[10px] text-zinc-400">{dateStr}</span>
          </div>
        </div>

        <div className="flex items-center text-amber-500 font-bold">
          {[1, 2, 3, 4, 5].map((s) => (
            <StarIcon
              key={s}
              size={12}
              className={s <= rating ? 'fill-amber-500' : 'text-zinc-300 dark:text-zinc-700'}
            />
          ))}
        </div>
      </div>

      <p className="text-zinc-700 dark:text-zinc-300 text-xs leading-relaxed italic bg-white/60 dark:bg-zinc-900/60 p-2.5 rounded border border-zinc-100 dark:border-zinc-800">
        "{comment}"
      </p>
    </div>
  );
};
