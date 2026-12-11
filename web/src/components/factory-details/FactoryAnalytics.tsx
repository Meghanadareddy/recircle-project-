import React from 'react';
import { Analytics01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface FactoryAnalyticsProps {
  factory?: any;
}

export const FactoryAnalytics: React.FC<FactoryAnalyticsProps> = () => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Analytics01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Facility Operational Analytics & Efficiency Trends
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase">Pickup SLA Completion Rate</span>
          <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">98.5%</p>
          <span className="text-[10px] text-zinc-500">Based on 240+ completed requests</span>
        </div>

        <div className="p-3.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase">Average Dispatch Response</span>
          <p className="text-xl font-black text-blue-600 dark:text-blue-400">14 Mins</p>
          <span className="text-[10px] text-zinc-500">From lister request to assignment</span>
        </div>

        <div className="p-3.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase">Repeat Customer Rate</span>
          <p className="text-xl font-black text-purple-600 dark:text-purple-400">82.4%</p>
          <span className="text-[10px] text-zinc-500">High lister satisfaction</span>
        </div>
      </div>
    </Card>
  );
};
