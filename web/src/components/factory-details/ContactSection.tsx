import React from 'react';
import { CallIcon, Mail01Icon, Location01Icon, Navigation01Icon } from 'hugeicons-react';
import { getExternalOsmDirectionsUrl } from '../../lib/osm';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface ContactSectionProps {
  factory: any;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ factory }) => {
  if (!factory) return null;

  const fullAddress = [factory.address, factory.city, factory.state, factory.pincode]
    .filter(Boolean)
    .join(', ');

  const openNavigation = () => {
    const lat = Number(factory.latitude);
    const lng = Number(factory.longitude);
    const url =
      Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0
        ? getExternalOsmDirectionsUrl(lat, lng)
        : `https://www.openstreetmap.org/search?query=${encodeURIComponent(fullAddress)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <CallIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Facility Contact Workspace
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-3.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <CallIcon size={12} /> Direct Dispatch Helpline
          </span>
          <p className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{factory.phone || '+91 98765 43210'}</p>
        </div>

        <div className="p-3.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <Mail01Icon size={12} /> Support Email
          </span>
          <p className="font-bold text-zinc-800 dark:text-zinc-200 truncate">{factory.email || `hub@factory-${factory.id}.org`}</p>
        </div>

        <div className="sm:col-span-2 p-3.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
              <Location01Icon size={12} /> Registered Address
            </span>
            <Button
              onClick={openNavigation}
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 cursor-pointer"
            >
              <Navigation01Icon size={12} className="mr-1" /> Open Maps
            </Button>
          </div>
          <p className="font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed">{fullAddress}</p>
        </div>
      </div>
    </Card>
  );
};
