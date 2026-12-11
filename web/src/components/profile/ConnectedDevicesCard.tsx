import React from 'react';
import { Wifi01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

export const ConnectedDevicesCard: React.FC = () => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Wifi01Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Connected Device Sessions
        </h3>
      </div>

      <div className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <div>
          <h4 className="font-bold text-zinc-900 dark:text-white text-xs">Chrome / Windows (Current Session)</h4>
          <p className="text-[10px] text-zinc-500">IP: 103.22.88.10 • Mumbai, IN</p>
        </div>
        <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px]">
          ACTIVE NOW
        </Badge>
      </div>
    </Card>
  );
};
