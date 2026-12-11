import React, { useState } from 'react';
import { CheckmarkCircle02Icon, CheckListIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Progress } from '../ui/progress';

export const PreparationChecklist: React.FC = () => {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({
    0: true,
    1: true,
  });

  const items = [
    { label: 'Package waste materials securely in bags or containers' },
    { label: 'Segregate hazardous or liquid waste into separate bins' },
    { label: 'Ensure pickup loading area is accessible for driver vehicle' },
    { label: 'Keep phone available for driver dispatch call' },
    { label: 'Verify item count against listing manifest' },
  ];

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / items.length) * 100);

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <CheckListIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Pickup Readiness & Preparation Checklist
          </h3>
        </div>
        <span className="font-bold text-emerald-600 dark:text-emerald-400">
          {progressPercent}% Ready
        </span>
      </div>

      <Progress value={progressPercent} className="h-2 bg-zinc-100 dark:bg-zinc-800" />

      <div className="space-y-2">
        {items.map((item, idx) => {
          const isDone = !!checkedItems[idx];
          return (
            <div
              key={idx}
              onClick={() => toggleCheck(idx)}
              className={`p-3 rounded-md border flex items-center justify-between cursor-pointer transition-all ${
                isDone
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-300 font-bold'
                  : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <span>{item.label}</span>
              <CheckmarkCircle02Icon
                size={16}
                className={isDone ? 'text-emerald-500' : 'text-zinc-300 dark:text-zinc-700'}
              />
            </div>
          );
        })}
      </div>
    </Card>
  );
};
