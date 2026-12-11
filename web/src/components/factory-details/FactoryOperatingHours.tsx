import React from 'react';
import { Clock01Icon, Calendar01Icon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface FactoryOperatingHoursProps {
  factory?: any;
}

export const FactoryOperatingHours: React.FC<FactoryOperatingHoursProps> = () => {
  const schedule = [
    { day: 'Monday', hours: '08:00 AM - 06:00 PM', isToday: true },
    { day: 'Tuesday', hours: '08:00 AM - 06:00 PM', isToday: false },
    { day: 'Wednesday', hours: '08:00 AM - 06:00 PM', isToday: false },
    { day: 'Thursday', hours: '08:00 AM - 06:00 PM', isToday: false },
    { day: 'Friday', hours: '08:00 AM - 06:00 PM', isToday: false },
    { day: 'Saturday', hours: '09:00 AM - 04:00 PM', isToday: false },
    { day: 'Sunday', hours: 'Closed for Maintenance', isToday: false, isClosed: true },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Clock01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Operating Schedule & Dispatch Hours
          </h3>
        </div>
        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
          <CheckmarkCircle02Icon size={12} className="mr-1 inline" /> OPEN NOW • Closes 6:00 PM
        </Badge>
      </div>

      <div className="space-y-2 font-mono text-xs">
        {schedule.map((item, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-md flex items-center justify-between transition-colors ${
              item.isToday
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-300 font-bold'
                : 'bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            <span className="flex items-center">
              <Calendar01Icon size={14} className="mr-2 text-zinc-400" />
              {item.day} {item.isToday && <span className="ml-2 text-[10px] text-emerald-500">(Today)</span>}
            </span>
            <span className={item.isClosed ? 'text-zinc-400 italic' : 'font-bold'}>
              {item.hours}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
};
