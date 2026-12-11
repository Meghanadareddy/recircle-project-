import React from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { CheckmarkCircle02Icon, Clock01Icon } from 'hugeicons-react';

interface PickupProgressTrackerProps {
  pickup: any;
}

export const PickupProgressTracker: React.FC<PickupProgressTrackerProps> = ({ pickup }) => {
  const currentStatus = (pickup?.status || 'pending').toLowerCase();

  const stages = [
    { key: 'pending', label: 'Listing Created' },
    { key: 'accepted', label: 'Accepted by Hub' },
    { key: 'scheduled', label: 'Schedule Confirmed' },
    { key: 'driver_assigned', label: 'Driver Assigned' },
    { key: 'in_transit', label: 'Driver En Route' },
    { key: 'collected', label: 'Waste Collected' },
    { key: 'processing', label: 'Processing' },
    { key: 'completed', label: 'Completed' },
  ];

  const statusMap: Record<string, number> = {
    pending: 0,
    accepted: 1,
    scheduled: 2,
    driver_assigned: 3,
    in_transit: 4,
    collected: 5,
    processing: 6,
    completed: 7,
  };

  const currentIndex = statusMap[currentStatus] ?? 1;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
          <Clock01Icon size={16} className="text-emerald-500" /> Interactive Pickup Progress Tracker
        </h3>
        <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-500">
          STAGE {currentIndex + 1} OF {stages.length}
        </Badge>
      </div>

      {/* Horizontal Steps Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {stages.map((st, idx) => {
          const isCompleted = idx < currentIndex || currentStatus === 'completed';
          const isCurrent = idx === currentIndex && currentStatus !== 'completed';

          return (
            <div
              key={st.key}
              className={`p-2.5 rounded-md border text-center space-y-1 transition-all ${
                isCompleted
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold'
                  : isCurrent
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-900 dark:text-emerald-300 font-black animate-pulse'
                  : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-400'
              }`}
            >
              <div className="flex justify-center">
                {isCompleted ? (
                  <CheckmarkCircle02Icon size={14} className="text-emerald-500" />
                ) : isCurrent ? (
                  <Clock01Icon size={14} className="text-emerald-500 animate-spin" />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                )}
              </div>
              <p className="text-[10px] leading-tight truncate">{st.label}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
