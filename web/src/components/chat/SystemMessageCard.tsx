import React from 'react';
import { CheckmarkCircle02Icon } from 'hugeicons-react';

interface SystemMessageCardProps {
  title: string;
  timestamp?: string;
}

export const SystemMessageCard: React.FC<SystemMessageCardProps> = ({ title, timestamp }) => {
  return (
    <div className="my-4 flex items-center justify-center font-mono text-[10px]">
      <div className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 flex items-center space-x-1.5 shadow-xs">
        <CheckmarkCircle02Icon size={12} className="text-emerald-500" />
        <span className="font-bold text-zinc-700 dark:text-zinc-300">{title}</span>
        {timestamp && <span>• {timestamp}</span>}
      </div>
    </div>
  );
};
