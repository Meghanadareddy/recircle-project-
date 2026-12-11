import React from 'react';
import { Card } from '../../ui/card';
import { Location01Icon, Calendar01Icon } from 'hugeicons-react';

interface PickupInformationCardProps {
  listing: any;
}

export const PickupInformationCard: React.FC<PickupInformationCardProps> = ({ listing }) => {
  const address = listing?.address || 'Bandra West, Industrial Area, Mumbai 400050';

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Location01Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Logistics & Pickup Site Protocol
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
              <Calendar01Icon size={12} className="mr-1 text-purple-500" /> Tomorrow (09:00 - 14:00)
            </span>
          </div>

          <div>
            <span className="text-[10px] text-zinc-400 uppercase block">Vehicle Requirement</span>
            <span className="font-bold text-zinc-900 dark:text-white text-xs">Medium Freight Truck (1.5T)</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
