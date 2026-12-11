import React from 'react';
import {
  FactoryIcon,
  Tick02Icon,
  Cancel01Icon,
  Calendar01Icon,
  UserCircleIcon,
  StarIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface PickupCardProps {
  pickup: any;
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
  isAccepting?: boolean;
  isRejecting?: boolean;
}

export const PickupCard: React.FC<PickupCardProps> = ({
  pickup,
  onAccept,
  onReject,
  isAccepting,
  isRejecting,
}) => {
  const toStr = (val: any, fallback: string): string => {
    if (val == null) return fallback;
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (typeof val === 'object') return val.name || val.address || fallback;
    return fallback;
  };

  const status = pickup?.status?.toLowerCase() || 'pending';
  const factory = pickup?.factory;
  const factoryName = toStr(factory?.name, 'Partner Recycling Center');
  const factoryAddress = toStr(factory?.address, 'Certified Recycling Processing Hub');
  const driverNameStr = toStr(pickup?.driver_name, 'Driver Unassigned');
  const offerMsg = typeof pickup?.message === 'string' ? pickup.message : '';
  const offeredPrice = pickup?.offered_price ?? 0;

  const getStatusPill = (st: string) => {
    switch (st) {
      case 'accepted':
        return <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold">ACCEPTED</Badge>;
      case 'scheduled':
      case 'in_transit':
        return <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-[10px] font-mono font-bold">DISPATCHED</Badge>;
      case 'completed':
        return <Badge className="bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 text-[10px] font-mono font-bold">COMPLETED</Badge>;
      case 'rejected':
      case 'cancelled':
        return <Badge variant="outline" className="border-red-500/30 text-red-500 text-[10px] font-mono">DECLINED</Badge>;
      default:
        return <Badge variant="outline" className="border-amber-500/30 text-amber-500 text-[10px] font-mono">OFFER PENDING</Badge>;
    }
  };

  return (
    <Card className="p-4 bg-zinc-50/80 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="p-2 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-emerald-500 shrink-0">
            <FactoryIcon size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                {factoryName}
              </h4>
              {getStatusPill(status)}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono truncate">
              {factoryAddress}
            </p>
          </div>
        </div>

        {/* Offered Price / Reward */}
        <div className="text-right shrink-0">
          <span className="text-[10px] font-mono text-zinc-400 block uppercase">Offer Price</span>
          <span className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">
            ₹{offeredPrice.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Offer Message & Details */}
      {offerMsg && (
        <p className="text-xs text-zinc-600 dark:text-zinc-400 italic bg-white/60 dark:bg-zinc-900/60 p-2 rounded border border-zinc-100 dark:border-zinc-800">
          "{offerMsg}"
        </p>
      )}

      {/* Sub Info Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px] font-mono text-zinc-500 dark:text-zinc-400 border-t border-zinc-200/60 dark:border-zinc-800/60">
        <span className="flex items-center">
          <Calendar01Icon size={12} className="mr-1 text-zinc-400" />
          {typeof pickup?.scheduled_date === 'string' ? pickup.scheduled_date : 'Date TBD'}
        </span>
        <span className="flex items-center">
          <UserCircleIcon size={12} className="mr-1 text-zinc-400" />
          {driverNameStr}
        </span>
        <span className="flex items-center">
          <StarIcon size={12} className="mr-1 text-amber-500" />
          4.9 Factory Rating
        </span>
      </div>

      {/* Action Buttons for Pending Offers */}
      {status === 'pending' && (
        <div className="flex items-center space-x-2 pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60">
          {onAccept && (
            <Button
              onClick={() => onAccept(pickup.id)}
              disabled={isAccepting}
              size="sm"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono cursor-pointer"
            >
              <Tick02Icon size={14} className="mr-1" /> Accept Offer
            </Button>
          )}

          {onReject && (
            <Button
              onClick={() => onReject(pickup.id)}
              disabled={isRejecting}
              variant="outline"
              size="sm"
              className="border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-red-500/10 hover:text-red-600 text-xs font-bold font-mono cursor-pointer"
            >
              <Cancel01Icon size={14} className="mr-1" /> Decline
            </Button>
          )}
        </div>
      )}
    </Card>
  );
};
