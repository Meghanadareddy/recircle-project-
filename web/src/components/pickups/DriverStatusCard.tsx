import React from 'react';
import { UserIcon, CallIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface DriverStatusCardProps {
  driver: any;
}

export const DriverStatusCard: React.FC<DriverStatusCardProps> = ({ driver }) => {
  if (!driver || !driver.name) {
    return (
      <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-dashed border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-400 flex items-center justify-between">
        <span>Driver Status: Pending Dispatch Assignment</span>
        <Badge variant="outline" className="text-[9px]">QUEUED</Badge>
      </div>
    );
  }

  const name = driver.name;
  const phone = driver.phone || driver.driver_phone;
  const vehicle = driver.vehicle || driver.vehicle_number || 'Dispatch Vehicle';

  return (
    <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between font-mono text-xs">
      <div className="flex items-center space-x-2.5 min-w-0">
        <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 font-bold">
          <UserIcon size={16} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center space-x-1.5">
            <h4 className="font-bold text-zinc-900 dark:text-white truncate text-xs">
              {name}
            </h4>
            <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-500 px-1 py-0">
              ASSIGNED
            </Badge>
          </div>
          <span className="text-[10px] text-zinc-500 truncate block">
            {vehicle}
          </span>
        </div>
      </div>

      {phone && (
        <div className="flex items-center space-x-1 shrink-0">
          <Button
            onClick={() => toast.success(`Calling driver ${phone}...`)}
            variant="outline"
            size="sm"
            className="h-7 px-2 text-[10px] border-zinc-200 dark:border-zinc-800"
          >
            <CallIcon size={12} className="mr-1" /> Call
          </Button>
        </div>
      )}
    </div>
  );
};
