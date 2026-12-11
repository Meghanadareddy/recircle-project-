import React, { useMemo } from 'react';
import { Map } from '../ui/map';
import type { MapMarker } from '../ui/map';
import { Location01Icon, Navigation01Icon } from 'hugeicons-react';
import { getExternalOsmDirectionsUrl } from '../../lib/osm';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface FactoryServiceMapProps {
  factory: any;
}

export const FactoryServiceMap: React.FC<FactoryServiceMapProps> = ({ factory }) => {
  const lat = Number(factory?.latitude || 19.076);
  const lng = Number(factory?.longitude || 72.8777);

  const markers = useMemo<MapMarker[]>(() => {
    return [
      {
        id: `factory-${factory?.id}`,
        type: 'factory',
        title: factory?.name || 'Recycling Center',
        status: factory?.city ? `${factory.city}, ${factory.state}` : 'Processing Hub',
        lat,
        lng,
      },
    ];
  }, [factory, lat, lng]);

  const openDirections = () => {
    const osmUrl = getExternalOsmDirectionsUrl(lat, lng);
    window.open(osmUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3 font-mono">
        <div className="flex items-center space-x-2">
          <Location01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Facility Geolocation & Service Coverage Map
          </h3>
        </div>
        <Button
          onClick={openDirections}
          variant="outline"
          size="sm"
          className="text-xs font-bold text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 cursor-pointer"
        >
          <Navigation01Icon size={14} className="mr-1.5" /> Get Directions
        </Button>
      </div>

      <div className="relative rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-xs h-72 sm:h-80 w-full">
        <Map center={[lng, lat]} zoom={13} markers={markers} className="w-full h-full" />
      </div>
    </Card>
  );
};
