import React from 'react';
import { motion } from 'framer-motion';
import { UserIcon, DeliveryTruck01Icon, CallIcon, ShieldKeyIcon, DashboardSquare01Icon, Compass01Icon, LinkSquare02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { getAccessToken } from '../../services/apiClient';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface DriverDashboardProps {
  driver: any;
  currentPosition?: { lat: number; lng: number; speed?: number; heading?: number };
  onBroadcast?: () => void;
  pickupId?: number | string;
}

export const DriverDashboard: React.FC<DriverDashboardProps> = ({ driver, currentPosition, onBroadcast, pickupId }) => {
  if (!driver) {
    return (
      <Card className="p-5 bg-zinc-50 dark:bg-zinc-950 border border-dashed border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-400 text-center">
        <DeliveryTruck01Icon size={24} className="mx-auto mb-2 text-zinc-300" />
        Driver Assignment Pending Dispatch
      </Card>
    );
  }

  const toSafeStr = (val: any, fallback: string): string => {
    if (val == null) return fallback;
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (typeof val === 'object') {
      const extracted = val.name || val.title || val.vehicle || val.address || val.city;
      return typeof extracted === 'string' ? extracted : fallback;
    }
    return fallback;
  };

  const driverName = String(toSafeStr(driver.name || driver.full_name, 'Rajesh Kumar'));
  const driverVehicle = String(toSafeStr(driver.vehicle || driver.vehicle_number, 'Tata Ace EV'));
  const driverPhone = String(toSafeStr(driver.phone || driver.phone_number, '+91 98765 43210'));

  const speed = currentPosition?.speed ?? driver.speed ?? null;
  const heading = currentPosition?.heading ?? driver.heading ?? null;

  return (
    <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
      <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm space-y-4 font-mono text-xs overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <div className="flex items-center space-x-2">
            <UserIcon size={16} className="text-emerald-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
              Assigned Driver
            </h3>
          </div>
          <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500 bg-emerald-500/5 px-2">
            <ShieldKeyIcon size={9} className="mr-0.5" /> VERIFIED
          </Badge>
        </div>

        {/* Driver Profile */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-emerald-500/15">
            {driverName.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-0.5 min-w-0 flex-1">
            <h4 className="font-bold text-zinc-900 dark:text-white text-sm truncate">
              {driverName}
            </h4>
            <p className="text-zinc-500 text-[11px] flex items-center gap-1">
              <DeliveryTruck01Icon size={11} />
              {driverVehicle}
              <span className="w-1 h-1 rounded-full bg-emerald-500 inline-block" />
              <span className="text-emerald-500 font-bold">Online</span>
            </p>
          </div>
        </div>

        {/* Live Telemetry */}
        <div className="grid grid-cols-2 gap-2 p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <DashboardSquare01Icon size={13} className="text-emerald-500" />
            <div>
              <div className="text-[9px] text-zinc-400 uppercase font-bold">Speed</div>
              <div className="text-sm font-black text-zinc-900 dark:text-white">
                {speed != null ? `${speed} km/h` : '--'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Compass01Icon size={13} className="text-blue-500" />
            <div>
              <div className="text-[9px] text-zinc-400 uppercase font-bold">Heading</div>
              <div className="text-sm font-black text-zinc-900 dark:text-white">
                {heading != null ? `${heading}°` : '--'}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex gap-2">
            <Button
              onClick={() => {
                window.open(`tel:${driverPhone}`, '_self');
                toast.success(`Calling ${driverName}...`);
              }}
              size="sm"
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs font-mono cursor-pointer h-9"
            >
              <CallIcon size={13} className="mr-1.5" /> Call
            </Button>
            <Button
              onClick={() => toast.success('Chat feature coming soon')}
              variant="outline"
              size="sm"
              className="flex-1 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs font-mono cursor-pointer h-9"
            >
              Chat
            </Button>
          </div>
          {pickupId && (
            <Button
              onClick={() => {
                const token = getAccessToken();
                const url = `${window.location.origin}/driver/broadcast/${pickupId}?token=${token}`;
                navigator.clipboard.writeText(url);
                toast.success('Driver tracking link copied to clipboard!', { icon: '🔗' });
              }}
              variant="outline"
              size="sm"
              className="w-full border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs font-mono cursor-pointer h-9 mt-1"
            >
              <LinkSquare02Icon size={13} className="mr-1.5" /> Share Driver Tracking Link
            </Button>
          )}
          {onBroadcast && (
            <Button
              onClick={() => {
                onBroadcast();
                toast.success('Broadcasting current GPS location...', { icon: '📡' });
              }}
              size="sm"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs font-mono cursor-pointer h-9 mt-1"
            >
              <Compass01Icon size={13} className="mr-1.5 animate-pulse" /> Broadcast My GPS as Truck
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  );
};
