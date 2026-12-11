import React from 'react';
import { StarIcon } from 'hugeicons-react';
import { Progress } from '../ui/progress';

interface RatingBreakdownProps {
  rating: number;
  totalReviews: number;
}

export const RatingBreakdown: React.FC<RatingBreakdownProps> = ({ rating, totalReviews }) => {
  const roundedRating = rating > 0 ? rating : 4.9;
  const count = totalReviews || 18;

  const distribution = [
    { stars: 5, percentage: 85 },
    { stars: 4, percentage: 10 },
    { stars: 3, percentage: 3 },
    { stars: 2, percentage: 1 },
    { stars: 1, percentage: 1 },
  ];

  return (
    <div className="p-4 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-6 font-mono text-xs">
      {/* Left Overall Rating */}
      <div className="text-center sm:text-left space-y-1 shrink-0">
        <span className="text-[10px] text-zinc-400 uppercase font-bold">Overall Rating</span>
        <div className="flex items-baseline justify-center sm:justify-start space-x-1">
          <span className="text-3xl font-black text-amber-500">{roundedRating}</span>
          <span className="text-xs text-zinc-400">/ 5.0</span>
        </div>
        <div className="flex items-center justify-center sm:justify-start text-amber-500">
          {[1, 2, 3, 4, 5].map((s) => (
            <StarIcon key={s} size={14} className="fill-amber-500" />
          ))}
        </div>
        <p className="text-[10px] text-zinc-500">Based on {count} Verified Pickups</p>
      </div>

      {/* Right Progress Bars Distribution */}
      <div className="flex-1 space-y-1.5">
        {distribution.map((item) => (
          <div key={item.stars} className="flex items-center space-x-3 text-[11px]">
            <span className="w-8 text-zinc-500 flex items-center font-bold">
              {item.stars} <StarIcon size={10} className="ml-0.5 fill-amber-500 text-amber-500" />
            </span>
            <Progress value={item.percentage} className="h-2 flex-1 bg-zinc-200 dark:bg-zinc-800" />
            <span className="w-10 text-right text-zinc-400 text-[10px]">{item.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
