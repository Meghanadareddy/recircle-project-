import React from 'react';
import { Location01Icon, Navigation01Icon } from 'hugeicons-react';
import { getExternalOsmDirectionsUrl } from '../../lib/osm';
import { Card } from '../ui/card';
import { WasteMap } from './WasteMap';

interface WasteLocationCardProps {
  listing: any;
  pickup?: any;
}

export const WasteLocationCard: React.FC<WasteLocationCardProps> = ({ listing, pickup }) => {
  const fullAddress = [
    listing?.pickup_address,
    listing?.pickup_city,
    listing?.pickup_state,
    listing?.pickup_pincode,
  ]
    .filter(Boolean)
    .join(', ') || 'Pickup Address Provided';

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Location01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Pickup Location & Logistics Map
          </h3>
        </div>
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          OpenStreetMap Nominatim
        </span>
      </div>

      <div className="space-y-3">
        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-3 text-xs">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] font-mono text-zinc-400 uppercase">Registered Pickup Address</span>
            <p className="font-semibold text-zinc-900 dark:text-white leading-relaxed truncate">{fullAddress}</p>
          </div>
          <a
            href={
              listing?.pickup_latitude && listing?.pickup_longitude
                ? getExternalOsmDirectionsUrl(
                    Number(listing.pickup_latitude),
                    Number(listing.pickup_longitude)
                  )
                : `https://www.openstreetmap.org/search?query=${encodeURIComponent(fullAddress)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-md text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 shrink-0 font-mono text-[10px] font-bold flex items-center gap-1"
          >
            <Navigation01Icon size={14} /> OpenStreetMap
          </a>
        </div>

        {/* Map Container */}
        <WasteMap listing={listing} pickup={pickup} />
      </div>
    </Card>
  );
};
