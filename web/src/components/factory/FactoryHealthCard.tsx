import React from 'react';
import { Activity01Icon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

export const FactoryHealthCard: React.FC = () => {
  const telemetry = [
    { label: 'Plant Grid Power', status: 'ONLINE', color: 'bg-emerald-500', detail: 'Grid Stable (240V)' },
    { label: 'Sortation Conveyor #1', status: 'HEALTHY', color: 'bg-emerald-500', detail: '88% Utilization' },
    { label: 'Shredder Machinery #2', status: 'ACTIVE', color: 'bg-emerald-500', detail: '3,200 RPM Operational' },
    { label: 'Logistics Fleet Dispatch', status: 'READY', color: 'bg-emerald-500', detail: '6/6 Drivers On Duty' },
  ];

  return (
    <Card className="p-4 bg-zinc-950 border border-zinc-800 text-white rounded-md shadow-xs space-y-3 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
        <div className="flex items-center space-x-2">
          <Activity01Icon size={16} className="text-emerald-400 animate-pulse" />
          <h3 className="text-xs font-bold text-white tracking-wide uppercase">
            Industrial Facility Telemetry & System Health
          </h3>
        </div>
        <span className="text-[10px] text-emerald-400 font-bold flex items-center">
          <CheckmarkCircle02Icon size={12} className="mr-1" /> ALL SYSTEMS NORMAL
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {telemetry.map((item, idx) => (
          <div key={idx} className="p-2.5 rounded bg-zinc-900 border border-zinc-800 flex items-center space-x-3">
            <span className={`w-2.5 h-2.5 rounded-full ${item.color} animate-pulse shrink-0`} />
            <div className="overflow-hidden">
              <span className="text-[11px] font-bold text-zinc-200 block truncate">{item.label}</span>
              <span className="text-[9px] text-zinc-500 block truncate">{item.detail}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
