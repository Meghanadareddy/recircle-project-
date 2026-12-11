import React from 'react';

interface DateSeparatorProps {
  label?: string;
}

export const DateSeparator: React.FC<DateSeparatorProps> = ({ label = 'Today' }) => {
  return (
    <div className="my-6 flex items-center justify-center font-mono text-[10px] text-zinc-400 uppercase tracking-widest relative">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
      </div>
      <span className="relative bg-zinc-50 dark:bg-zinc-950 px-3 font-bold text-zinc-500">{label}</span>
    </div>
  );
};
