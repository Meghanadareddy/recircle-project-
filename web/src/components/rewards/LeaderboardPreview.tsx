import React from 'react';
import { Award01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface LeaderboardPreviewProps {
  user?: any;
  wallet?: any;
}

export const LeaderboardPreview: React.FC<LeaderboardPreviewProps> = ({ user, wallet }) => {
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);
  const userName = user?.full_name || 'You';
  
  const getBadge = (pts: number) => {
    if (pts >= 5000) return 'DIAMOND';
    if (pts >= 2000) return 'PLATINUM';
    if (pts >= 500) return 'GOLD';
    return 'BRONZE';
  };

  const leaders = [
    { rank: 1, name: `${userName} (Your Account)`, points: `${points.toLocaleString()} PTS`, badge: getBadge(points) },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Award01Icon size={18} className="text-amber-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Community Leaderboard
          </h3>
        </div>
      </div>

      <div className="space-y-2">
        {leaders.map((user) => (
          <div key={user.rank} className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="font-black text-amber-500 text-sm">#{user.rank}</span>
              <span className="font-bold text-zinc-900 dark:text-white">{user.name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-[9px] border-amber-500/30 text-amber-500">
                {user.badge}
              </Badge>
              <span className="font-black text-purple-600 dark:text-purple-400">{user.points}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
