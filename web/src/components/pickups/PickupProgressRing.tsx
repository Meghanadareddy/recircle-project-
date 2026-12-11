import React from 'react';

interface PickupProgressRingProps {
  status: string;
}

export const PickupProgressRing: React.FC<PickupProgressRingProps> = ({ status }) => {
  const percentageMap: Record<string, number> = {
    pending: 15,
    accepted: 30,
    scheduled: 40,
    driver_assigned: 55,
    in_transit: 70,
    collected: 85,
    processing: 95,
    completed: 100,
    cancelled: 0,
  };

  const percentage = percentageMap[status?.toLowerCase()] ?? 20;

  return (
    <div className="flex items-center space-x-2 font-mono text-xs">
      <div className="relative w-8 h-8 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
          <path
            className="text-zinc-200 dark:text-zinc-800"
            strokeWidth="3.5"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            className="text-emerald-500 transition-all duration-500 ease-out"
            strokeDasharray={`${percentage}, 100`}
            strokeWidth="3.5"
            strokeLinecap="round"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <span className="absolute text-[9px] font-bold text-zinc-900 dark:text-white">
          {percentage}%
        </span>
      </div>
      <span className="text-[10px] text-zinc-400 font-bold uppercase">Completion</span>
    </div>
  );
};
