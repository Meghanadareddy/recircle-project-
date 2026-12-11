import React from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { UserIcon } from 'hugeicons-react';

interface ActivePickupBoardProps {
  pickups: any[];
}

export const ActivePickupBoard: React.FC<ActivePickupBoardProps> = ({ pickups }) => {
  const list = pickups.length > 0 ? pickups : [
    { id: 101, user: 'John Doe', weight: '25 KG', waste: 'Plastics', status: 'IN_TRANSIT', driver: 'Ramesh K.' },
    { id: 102, user: 'Green Cafe', weight: '80 KG', waste: 'Cardboard', status: 'ACCEPTED', driver: 'Suresh M.' },
    { id: 103, user: 'Tech Corp', weight: '45 KG', waste: 'E-Waste', status: 'SCHEDULED', driver: 'Assigning...' },
  ];

  const toStr = (val: any, fallback: string): string => {
    if (val == null) return fallback;
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (typeof val === 'object') {
      const extracted = val.name || val.full_name || val.title || val.vehicle_number || val.driver_name || fallback;
      return typeof extracted === 'string' ? extracted : fallback;
    }
    return fallback;
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <UserIcon size={18} className="text-purple-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Active Pickup Command Kanban Stream
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {list.map((item: any, idx: number) => {
          const clientName = toStr(item.user, 'Client Partner');
          const wasteName = toStr(item.waste || item.listing || item.waste_listing, 'Mixed Waste');
          const driverName = toStr(item.driver || item.driver_name, 'Assigned');
          const weightStr = typeof item.weight === 'string' ? item.weight : (item.quantity_kg ? `${item.quantity_kg} KG` : '30 KG');

          const statusStr = (typeof item.status === 'string' ? item.status : 'active').toLowerCase();
          let statusText = 'On Route';
          let statusColor = 'text-emerald-500';
          if (statusStr === 'completed') {
            statusText = 'Settled & Completed';
            statusColor = 'text-emerald-400';
          } else if (statusStr === 'pending' || statusStr === 'requested') {
            statusText = 'Pending Dispatch';
            statusColor = 'text-amber-500';
          } else if (statusStr === 'accepted' || statusStr === 'scheduled') {
            statusText = 'Pickup Scheduled';
            statusColor = 'text-blue-500';
          } else if (statusStr === 'in_transit' || statusStr === 'en_route') {
            statusText = 'Driver On Route';
            statusColor = 'text-emerald-500';
          } else if (statusStr === 'arrived' || statusStr === 'picked_up') {
            statusText = 'Material at Plant';
            statusColor = 'text-purple-500';
          }

          return (
            <div key={idx} className="p-3.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-900 dark:text-white">REQ-{item.id}</span>
                <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-500 uppercase">
                  {typeof item.status === 'string' ? item.status : 'ACTIVE'}
                </Badge>
              </div>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 font-sans">
                Client: {clientName} • {wasteName} ({weightStr})
              </p>
              <div className="text-[10px] text-zinc-500 flex justify-between pt-1 border-t border-zinc-200/50 dark:border-zinc-800">
                <span>Driver: {driverName}</span>
                <span className={`font-bold ${statusColor}`}>{statusText}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
