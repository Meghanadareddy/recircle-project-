import React from 'react';
import { Award01Icon, CheckmarkCircle02Icon } from 'hugeicons-react';

interface AchievementCardProps {
  achievement: any;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({ achievement }) => {
  const isUnlocked = achievement.isUnlocked ?? true;

  return (
    <div
      className={`p-3.5 rounded-md border space-y-2 font-mono text-xs transition-all ${
        isUnlocked
          ? 'bg-purple-500/5 border-purple-500/30 text-zinc-900 dark:text-white'
          : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 opacity-60'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold">
          <Award01Icon size={16} />
        </div>
        {isUnlocked && (
          <CheckmarkCircle02Icon size={14} className="text-emerald-500" />
        )}
      </div>

      <div className="space-y-0.5">
        <h4 className="font-bold text-xs">{achievement.title}</h4>
        <p className="text-[10px] text-zinc-500 leading-tight">{achievement.description}</p>
      </div>
    </div>
  );
};
