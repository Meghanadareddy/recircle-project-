import React from 'react';
import { UserIcon, DeliveryTruck01Icon, CallIcon, ShieldKeyIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { DriverPendingState } from './DriverPendingState';
import { toast } from 'react-hot-toast';

interface DriverProfileCardProps {
  driver: any;
}

export const DriverProfileCard: React.FC<DriverProfileCardProps> = ({ driver }) => {
  if (!driver) {
    return <DriverPendingState />;
  }

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <UserIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Assigned Logistics Driver & Vehicle
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-500 bg-emerald-500/5">
          <ShieldKeyIcon size={10} className="mr-0.5" /> BACKGROUND CHECKED
        </Badge>
      </div>

      <div className="flex items-start justify-between gap-4 flex-wrap sm:flex-nowrap">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-lg shrink-0">
            <UserIcon size={24} />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h4 className="font-bold text-zinc-900 dark:text-white text-sm truncate">
              {driver.name || 'Rajesh Kumar'}
            </h4>
            <p className="text-zinc-500 text-[11px] flex items-center">
              <DeliveryTruck01Icon size={12} className="mr-1" />
              {driver.vehicle || 'Tata Ace EV • MH-04-AB-1234'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            onClick={() => toast.success(`Calling driver ${driver.phone || '+91 98765 00000'}...`)}
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono"
          >
            <CallIcon size={14} className="mr-1.5" /> Call Driver
          </Button>
        </div>
      </div>
    </Card>
  );
};
