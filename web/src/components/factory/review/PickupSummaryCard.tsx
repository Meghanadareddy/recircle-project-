import React from 'react';
import { Card } from '../../ui/card';
import { Calendar01Icon, Location01Icon, PackageIcon, UserIcon } from 'hugeicons-react';

interface PickupSummaryCardProps {
  pickup: any;
}

export const PickupSummaryCard: React.FC<PickupSummaryCardProps> = ({ pickup }) => {
  const listing = pickup?.listing || pickup?.waste_listing;
  const user = pickup?.user || listing?.owner;

  const address = typeof listing?.pickup_address === 'string'
    ? listing.pickup_address
    : (typeof user?.address === 'string' ? user.address : 'Address provided upon schedule');

  const timeSlot = typeof listing?.preferred_time_slot === 'string'
    ? listing.preferred_time_slot
    : (typeof pickup?.scheduled_time_slot === 'string' ? pickup.scheduled_time_slot : 'Flexible Window');

  const rawDriver = pickup?.driver_name || (typeof pickup?.driver === 'string' ? pickup.driver : (pickup?.driver?.name || null));
  const driverName = typeof rawDriver === 'string' ? rawDriver : null;

  const rawVehicle = pickup?.vehicle_number || (pickup?.driver?.vehicle_number || null);
  const vehicle = typeof rawVehicle === 'string' ? rawVehicle : null;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <PackageIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Pickup Logistics & Site Specification
        </h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Pickup Location Address</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs font-sans flex items-center">
            <Location01Icon size={14} className="mr-1 text-emerald-500 shrink-0" />
            {address}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <div>
            <span className="text-[10px] text-zinc-400 uppercase block">Preferred Window</span>
            <span className="font-bold text-zinc-900 dark:text-white text-xs flex items-center">
              <Calendar01Icon size={12} className="mr-1 text-purple-500" /> {timeSlot}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-zinc-400 uppercase block">Dispatched Driver</span>
            <span className="font-bold text-emerald-500 text-xs flex items-center">
              <UserIcon size={12} className="mr-1 text-emerald-500" />
              {driverName ? `${driverName}${vehicle ? ` (${vehicle})` : ''}` : 'Unassigned'}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};
