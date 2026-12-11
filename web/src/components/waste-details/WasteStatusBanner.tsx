import React from 'react';
import {
  Clock01Icon,
  FactoryIcon,
  DeliveryTruck01Icon,
  Tick02Icon,
  AlertCircleIcon,
  Calendar01Icon,
} from 'hugeicons-react';

interface WasteStatusBannerProps {
  listing: any;
  pickup?: any;
}

export const WasteStatusBanner: React.FC<WasteStatusBannerProps> = ({ listing, pickup }) => {
  const status = (pickup?.status || listing?.status || 'active').toLowerCase();

  let bannerConfig = {
    bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-300',
    icon: <Clock01Icon size={24} className="text-emerald-500" />,
    title: 'Listing Active & Available for Factory Pickup Offers',
    message: 'Recycling factories in your area are reviewing this material. You will receive collection requests shortly.',
  };

  if (status === 'requested' || status === 'accepted') {
    bannerConfig = {
      bg: 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-300',
      icon: <FactoryIcon size={24} className="text-amber-500" />,
      title: 'Factory Pickup Offer Received / Accepted',
      message: `Factory center ${pickup?.factory?.name || 'partner'} has accepted this listing. Preparing dispatch schedule.`,
    };
  } else if (status === 'scheduled' || status === 'in_transit') {
    bannerConfig = {
      bg: 'bg-blue-500/10 border-blue-500/30 text-blue-900 dark:text-blue-300',
      icon: <DeliveryTruck01Icon size={24} className="text-blue-500" />,
      title: 'Logistics Scheduled & Collection In Progress',
      message: `Driver ${pickup?.driver_name || 'assigned'} is en route. Scheduled Window: ${pickup?.scheduled_date || 'Today'} ${pickup?.scheduled_time_slot || '09:00 AM - 12:00 PM'}.`,
    };
  } else if (status === 'completed') {
    bannerConfig = {
      bg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-900 dark:text-emerald-200',
      icon: <Tick02Icon size={24} className="text-emerald-500" />,
      title: 'Lifecycle Complete — Reward Points & Carbon Offsets Credited',
      message: 'Waste has been verified, collected, and processed by the partner factory. Rewards credited to your wallet.',
    };
  } else if (status === 'cancelled') {
    bannerConfig = {
      bg: 'bg-red-500/10 border-red-500/30 text-red-900 dark:text-red-300',
      icon: <AlertCircleIcon size={24} className="text-red-500" />,
      title: 'Listing Cancelled',
      message: 'This waste listing was cancelled and is no longer open for factory pickup requests.',
    };
  }

  return (
    <div className={`p-4 sm:p-5 rounded-md border backdrop-blur-md shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 ${bannerConfig.bg}`}>
      <div className="flex items-start space-x-3.5">
        <div className="p-2.5 rounded-md bg-white/80 dark:bg-zinc-900/80 shadow-xs shrink-0 mt-0.5">
          {bannerConfig.icon}
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-bold tracking-tight">
            {bannerConfig.title}
          </h3>
          <p className="text-xs opacity-90 leading-relaxed max-w-2xl">
            {bannerConfig.message}
          </p>
        </div>
      </div>

      {pickup && (
        <div className="flex items-center space-x-4 text-xs font-mono shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-current/10">
          <div className="space-y-0.5">
            <span className="opacity-75 block text-[10px] uppercase">Partner Factory</span>
            <strong className="font-bold truncate max-w-[140px] block">{pickup.factory?.name || 'Green Earth Hub'}</strong>
          </div>
          {pickup.scheduled_date && (
            <div className="space-y-0.5 border-l border-current/20 pl-4">
              <span className="opacity-75 block text-[10px] uppercase flex items-center">
                <Calendar01Icon size={10} className="mr-1" /> Schedule
              </span>
              <strong className="font-bold block">{pickup.scheduled_date}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
