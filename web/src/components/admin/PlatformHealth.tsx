import React from 'react';
import { Card } from '../ui/card';
import { ShieldKeyIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

export const PlatformHealth: React.FC = () => {
  const services = [
    { name: 'REST API Gateway', status: 'OPERATIONAL', latency: '16ms' },
    { name: 'MySQL Primary Database Engine', status: 'OPERATIONAL', latency: '3ms' },
    { name: 'WebSocket Realtime Telemetry', status: 'OPERATIONAL', latency: '8ms' },
    { name: 'Background Task Worker Queue', status: 'OPERATIONAL', latency: '2ms' },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <ShieldKeyIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Infrastructure & System Health
        </h3>
      </div>

      <div className="space-y-3">
        {services.map((svc, idx) => (
          <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 transition-colors hover:border-zinc-700">
            <span className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">{svc.name}</span>
            <div className="flex items-center space-x-2.5">
              <span className="text-[10px] text-zinc-400 font-mono">{svc.latency}</span>
              <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[9px] font-mono font-bold px-2 py-0.5">
                {svc.status}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
