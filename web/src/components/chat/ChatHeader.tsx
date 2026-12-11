import React from 'react';
import {
  InformationCircleIcon,
  UserIcon,
  Wifi01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface ChatHeaderProps {
  pickupId: number;
  pickup?: any;
  isConnected: boolean;
  onToggleInfo: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  pickupId,
  pickup,
  isConnected,
  onToggleInfo,
}) => {
  const factoryName = pickup?.factory?.name || pickup?.factory_name || 'Recycling Facility';
  const driverName = pickup?.driver_name || 'Driver Assigned';
  const statusLabel = pickup?.status ? pickup.status.toUpperCase().replace('_', ' ') : 'SCHEDULED';

  return (
    <Card className="p-3 sm:p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs flex items-center justify-between font-mono text-xs shrink-0">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold shrink-0">
          <UserIcon size={20} />
        </div>

        <div className="space-y-0.5">
          <div className="flex items-center space-x-2 flex-wrap gap-1">
            <h2 className="font-bold text-zinc-900 dark:text-white text-xs sm:text-sm">
              Pickup #{pickupId} Communication
            </h2>
            <Badge
              variant="outline"
              className={`text-[9px] px-1.5 py-0.5 font-bold ${isConnected ? 'border-emerald-500/40 text-emerald-500 bg-emerald-500/10' : 'border-amber-500/40 text-amber-500 bg-amber-500/10'}`}
            >
              <Wifi01Icon size={10} className="mr-1" />
              {isConnected ? 'LIVE WEBSOCKET' : 'POLLING ACTIVE'}
            </Badge>
          </div>

          <p className="text-[10px] text-zinc-500 flex items-center space-x-1.5 flex-wrap">
            <span>Factory: <strong className="text-zinc-700 dark:text-zinc-300">{factoryName}</strong></span>
            <span>•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{driverName} ({statusLabel})</span>
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Button
          onClick={onToggleInfo}
          variant="outline"
          size="sm"
          className="h-8 text-xs font-mono border-zinc-200 dark:border-zinc-800 cursor-pointer rounded-lg"
        >
          <InformationCircleIcon size={14} className="mr-1" /> Details
        </Button>
      </div>
    </Card>
  );
};
