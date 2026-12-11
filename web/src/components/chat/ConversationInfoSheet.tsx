import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { UserIcon, CallIcon, Location01Icon, Calendar01Icon } from 'hugeicons-react';
import { toast } from 'react-hot-toast';

interface ConversationInfoSheetProps {
  isOpen: boolean;
  onClose: () => void;
  pickupId: number;
  pickup?: any;
}

export const ConversationInfoSheet: React.FC<ConversationInfoSheetProps> = ({
  isOpen,
  onClose,
  pickupId,
  pickup,
}) => {
  const driverName = pickup?.driver_name || 'Assigned Driver';
  const driverPhone = pickup?.driver_phone || '';
  const vehicleNumber = pickup?.vehicle_number || pickup?.vehicle_details || 'Standard Logistics Vehicle';
  const factoryName = pickup?.factory?.name || pickup?.factory_name || 'Recycling Center';
  const scheduledTime = pickup?.scheduled_date || pickup?.preferred_pickup_date || 'Scheduled';
  const statusLabel = pickup?.status ? pickup.status.toUpperCase().replace('_', ' ') : 'ACTIVE';

  const handleCall = () => {
    if (driverPhone) {
      window.location.href = `tel:${driverPhone}`;
    } else {
      toast.success(`Contacting ${driverName}...`);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-900 dark:text-white space-y-4">
        <SheetHeader>
          <div className="flex items-center space-x-2 text-emerald-500">
            <UserIcon size={18} />
            <SheetTitle className="text-base font-bold font-mono">
              Pickup #{pickupId} Info
            </SheetTitle>
          </div>
          <SheetDescription className="text-xs text-zinc-500 font-mono">
            Logistics & Communication Summary
          </SheetDescription>
        </SheetHeader>

        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
          <span className="text-[10px] text-zinc-400 uppercase font-bold">Assigned Logistics Driver</span>
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-white">{driverName}</h4>
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] uppercase font-bold">
              {statusLabel}
            </Badge>
          </div>
          <p className="text-[11px] text-zinc-500">{vehicleNumber}</p>
          <Button onClick={handleCall} size="sm" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono mt-2 cursor-pointer rounded-lg">
            <CallIcon size={14} className="mr-1.5" /> {driverPhone ? `Call (${driverPhone})` : 'Call Driver'}
          </Button>
        </div>

        <div className="space-y-2 text-[11px]">
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
            <span className="text-zinc-500 flex items-center"><Location01Icon size={12} className="mr-1" /> Processing Facility</span>
            <span className="font-bold">{factoryName}</span>
          </div>
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
            <span className="text-zinc-500 flex items-center"><Calendar01Icon size={12} className="mr-1" /> Scheduled Date</span>
            <span>{scheduledTime}</span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
