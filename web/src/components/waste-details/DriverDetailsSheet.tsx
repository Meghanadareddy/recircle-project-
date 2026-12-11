import React from 'react';
import {
  UserCircleIcon,
  DeliveryTruck01Icon,
  CallIcon,
  ShieldKeyIcon,
  StarIcon,
} from 'hugeicons-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface DriverDetailsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  pickup: any;
}

export const DriverDetailsSheet: React.FC<DriverDetailsSheetProps> = ({
  isOpen,
  onClose,
  pickup,
}) => {
  if (!pickup) return null;

  const driverName = pickup.driver_name || 'Ramesh Kumar';
  const driverPhone = pickup.driver_phone || '+91 98112 34567';
  const vehicleReg = pickup.vehicle_number || 'MH 02 EQ 8821';

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-md bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 p-6 space-y-6 overflow-y-auto">
        <SheetHeader className="space-y-1 text-left p-0">
          <div className="flex items-center space-x-2 text-blue-500">
            <UserCircleIcon size={22} />
            <Badge variant="outline" className="text-[10px] font-mono border-blue-500/30 text-blue-600 dark:text-blue-400">
              BACKGROUND VERIFIED DRIVER
            </Badge>
          </div>
          <SheetTitle className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">
            {driverName}
          </SheetTitle>
          <SheetDescription className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
            Logistics Collection Specialist • Driver ID: DRV-884
          </SheetDescription>
        </SheetHeader>

        {/* Rating Card */}
        <div className="p-3.5 rounded-md bg-blue-500/5 dark:bg-blue-950/40 border border-blue-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <StarIcon size={18} className="text-amber-500 fill-amber-500" />
            <span className="text-sm font-bold text-zinc-900 dark:text-white">4.95 Rating (180+ Pickups)</span>
          </div>
          <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400 flex items-center">
            <ShieldKeyIcon size={14} className="mr-1" /> Active
          </span>
        </div>

        {/* Details Grid */}
        <div className="space-y-4 text-xs">
          <div className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
            <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
              <DeliveryTruck01Icon size={12} /> Vehicle Registration
            </span>
            <p className="font-bold text-zinc-900 dark:text-white font-mono text-sm">{vehicleReg}</p>
            <p className="text-[10px] text-zinc-500">Commercial Electric Waste Transport Truck</p>
          </div>

          <div className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
            <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
              <CallIcon size={12} /> Direct Contact Phone
            </span>
            <p className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-sm">{driverPhone}</p>
          </div>
        </div>

        <Button onClick={onClose} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs font-mono">
          Close Driver Details
        </Button>
      </SheetContent>
    </Sheet>
  );
};
