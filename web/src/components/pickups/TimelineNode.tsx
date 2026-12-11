import React from 'react';
import { CheckmarkCircle02Icon, Clock01Icon } from 'hugeicons-react';

interface TimelineNodeProps {
  label: string;
  isCompleted?: boolean;
  isCurrent?: boolean;
  timestamp?: string;
  notes?: string;
}

export const TimelineNode: React.FC<TimelineNodeProps> = ({
  label,
  isCompleted,
  isCurrent,
  timestamp,
  notes,
}) => {
  return (
    <div className="flex items-start space-x-3 font-mono text-xs relative group">
      {/* Node Bullet */}
      <div className="flex flex-col items-center shrink-0">
        <div
          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
            isCompleted
              ? 'bg-emerald-500 text-white shadow-xs'
              : isCurrent
              ? 'bg-emerald-500/20 text-emerald-500 border-2 border-emerald-500 animate-pulse ring-4 ring-emerald-500/10'
              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'
          }`}
        >
          {isCompleted ? (
            <CheckmarkCircle02Icon size={14} />
          ) : isCurrent ? (
            <Clock01Icon size={14} />
          ) : (
            <span className="w-2 h-2 rounded-full bg-zinc-400" />
          )}
        </div>
      </div>

      {/* Node Content */}
      <div className="space-y-0.5 min-w-0 pb-4">
        <div className="flex items-center space-x-2">
          <span
            className={`font-bold text-xs ${
              isCompleted
                ? 'text-zinc-900 dark:text-white'
                : isCurrent
                ? 'text-emerald-600 dark:text-emerald-400 font-black'
                : 'text-zinc-400'
            }`}
          >
            {label}
          </span>
          {timestamp && <span className="text-[10px] text-zinc-400">({timestamp})</span>}
        </div>
        {notes && <p className="text-[11px] text-zinc-500 leading-normal">{notes}</p>}
      </div>
    </div>
  );
};
