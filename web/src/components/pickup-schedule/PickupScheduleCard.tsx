import React from 'react';
import { Calendar01Icon, Location01Icon, Download01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface PickupScheduleCardProps {
  pickup: any;
}

export const PickupScheduleCard: React.FC<PickupScheduleCardProps> = ({ pickup }) => {
  const downloadIcsCalendar = () => {
    const title = `ReCircle Pickup #${pickup?.id}`;
    const desc = `Waste recycling collection at ${pickup?.address || 'Location'}`;
    const csContent = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${title}\nDESCRIPTION:${desc}\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([csContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pickup-${pickup?.id}-schedule.ics`;
    link.click();
    toast.success('Calendar event downloaded (.ics)');
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Calendar01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Schedule & Dispatch Parameters
          </h3>
        </div>
        <Button
          onClick={downloadIcsCalendar}
          variant="outline"
          size="sm"
          className="text-xs font-bold border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
        >
          <Download01Icon size={12} className="mr-1" /> Add to Calendar
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase">Confirmed Date & Window</span>
          <p className="font-bold text-zinc-900 dark:text-white">{pickup?.scheduled_date || 'Today, 2:00 PM - 4:00 PM'}</p>
        </div>

        <div className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase">Estimated Collection Duration</span>
          <p className="font-bold text-emerald-600 dark:text-emerald-400">15 - 20 Minutes</p>
        </div>

        <div className="sm:col-span-2 p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <Location01Icon size={12} /> Pickup Address Location
          </span>
          <p className="font-medium text-zinc-800 dark:text-zinc-200">
            {pickup?.address || '123 Enterprise Tech Park, Suburban Industrial Estate, Mumbai'}
          </p>
        </div>
      </div>
    </Card>
  );
};
