import React from 'react';
import { UserIcon } from 'hugeicons-react';

interface TypingIndicatorProps {
  name?: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ name = 'Driver' }) => {
  return (
    <div className="flex items-center space-x-2 my-2 font-mono text-xs text-zinc-400">
      <div className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500">
        <UserIcon size={14} />
      </div>
      <div className="p-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 flex items-center space-x-1">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
        <span className="text-[10px]">{name} is typing...</span>
      </div>
    </div>
  );
};
