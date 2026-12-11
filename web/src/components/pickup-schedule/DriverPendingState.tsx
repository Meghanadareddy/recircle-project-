import React from 'react';
import { UserIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

export const DriverPendingState: React.FC = () => {
  return (
    <div className="p-4 rounded-md bg-amber-500/5 border border-dashed border-amber-500/30 font-mono text-xs space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400">
          <UserIcon size={16} />
          <h4 className="font-bold">Driver Assignment Pending</h4>
        </div>
        <Badge variant="outline" className="text-[9px] border-amber-500/30 text-amber-500">
          IN QUEUE
        </Badge>
      </div>
      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
        A logistics driver is currently being matched to your route by the processing hub dispatch team.
      </p>
    </div>
  );
};
