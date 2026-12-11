import React from 'react';
import { Analytics01Icon } from 'hugeicons-react';

export const EmptyActivityState: React.FC = () => {
  return (
    <div className="p-6 rounded-md bg-zinc-50/50 dark:bg-zinc-900/40 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-2">
      <div className="w-10 h-10 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center mx-auto">
        <Analytics01Icon size={20} />
      </div>
      <h4 className="text-xs font-bold text-zinc-900 dark:text-white font-mono uppercase">
        No Activity Recorded Yet
      </h4>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
        Audit events, status changes, and factory interactions will be logged automatically as this listing progresses.
      </p>
    </div>
  );
};
