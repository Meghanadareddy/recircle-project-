import React from 'react';
import { Card } from '../ui/card';
import { Calendar01Icon, Clock01Icon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

interface PickupCalendarViewProps {
  pickups: any[];
}

export const PickupCalendarView: React.FC<PickupCalendarViewProps> = ({ pickups = [] }) => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Calendar01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Scheduled Logistics Calendar ({pickups.length} Operations)
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {pickups.map((p) => (
          <div key={p.id} className="p-3.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-900 dark:text-white">PICKUP #{p.id}</span>
              <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500">
                {p.status || 'SCHEDULED'}
              </Badge>
            </div>
            <div className="text-[11px] text-zinc-500 space-y-0.5">
              <p className="flex items-center">
                <Clock01Icon size={11} className="mr-1 text-zinc-400" />
                Scheduled: {p.scheduled_date || 'Today, 2:00 PM'}
              </p>
              <p>Category: {typeof p.waste_listing?.category?.name === 'string' ? p.waste_listing.category.name : (typeof p.waste_listing?.category === 'string' ? p.waste_listing.category : 'Recyclable Material')}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
