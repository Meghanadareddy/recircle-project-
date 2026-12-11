import React from 'react';
import { Calendar01Icon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

export const SchedulePendingState: React.FC = () => {
  return (
    <div className="p-4 rounded-md bg-blue-500/5 border border-dashed border-blue-500/30 font-mono text-xs space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
          <Calendar01Icon size={16} />
          <h4 className="font-bold">Schedule Awaiting Hub Confirmation</h4>
        </div>
        <Badge variant="outline" className="text-[9px] border-blue-500/30 text-blue-500">
          AWAITING CONFIRMATION
        </Badge>
      </div>
      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
        Your preferred pickup time slot is awaiting final confirmation from the processing facility team.
      </p>
    </div>
  );
};
