import React from 'react';
import { Card } from '../../ui/card';
import { CheckmarkCircle02Icon, Clock01Icon } from 'hugeicons-react';

interface ProductionTimelineProps {
  stages?: any[];
  currentStage?: string;
}

const ALL_STAGES = [
  { id: 'received', label: 'Factory Received & Weighed' },
  { id: 'sorting', label: 'Manual & Optical Sorting' },
  { id: 'washing', label: 'Industrial Washing & Decontamination' },
  { id: 'pelletizing', label: 'Shredding & Pelletizing' },
  { id: 'inspection', label: 'Final Quality Purity Inspection' },
  { id: 'completed', label: 'Processing Completed & Reward Settled' },
];

export const ProductionTimeline: React.FC<ProductionTimelineProps> = ({
  currentStage = 'received',
}) => {
  const currentIdx = ALL_STAGES.findIndex((s) => s.id === currentStage.toLowerCase());
  const activeIndex = currentIdx >= 0 ? currentIdx : 0;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Clock01Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Industrial Production Stages Timeline
        </h3>
      </div>

      <div className="space-y-4 relative pl-4 border-l border-zinc-200 dark:border-zinc-800 ml-2">
        {ALL_STAGES.map((st, idx) => {
          const isDone = idx <= activeIndex;
          const isCurrent = idx === activeIndex;

          return (
            <div key={st.id} className="relative space-y-1">
              <div
                className={`absolute -left-[21px] top-0.5 w-3.5 h-3.5 rounded-full border-2 ${
                  isDone
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-950 border-zinc-300 dark:border-zinc-700'
                }`}
              />

              <div className="flex items-center space-x-2">
                <span
                  className={`font-bold text-xs ${
                    isCurrent
                      ? 'text-emerald-500 font-black'
                      : isDone
                      ? 'text-zinc-900 dark:text-white'
                      : 'text-zinc-400'
                  }`}
                >
                  {st.label}
                </span>

                {isDone && <CheckmarkCircle02Icon size={12} className="text-emerald-500" />}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
