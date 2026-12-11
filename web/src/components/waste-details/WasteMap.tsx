import React, { useMemo } from 'react';
import { Map } from '../ui/map';
import type { MapMarker } from '../ui/map';
import { Location01Icon, Navigation01Icon } from 'hugeicons-react';
import { getExternalOsmDirectionsUrl } from '../../lib/osm';
import { Button } from '../ui/button';

interface WasteMapProps {
  listing: any;
  pickup?: any;
}

export const WasteMap: React.FC<WasteMapProps> = ({ listing, pickup }) => {
  const rawLat = Number(listing?.pickup_latitude ?? listing?.pickup_lat ?? listing?.latitude);
  const rawLng = Number(listing?.pickup_longitude ?? listing?.pickup_lng ?? listing?.longitude);
  const lat = Number.isFinite(rawLat) && rawLat !== 0 ? rawLat : 19.076;
  const lng = Number.isFinite(rawLng) && rawLng !== 0 ? rawLng : 72.8777;

  const markers = useMemo<MapMarker[]>(() => {
    const list: MapMarker[] = [
      {
        id: `lister-${listing?.id}`,
        type: 'user',
        title: listing?.title || 'Pickup Address',
        status: 'Pickup Location',
        lat,
        lng,
      },
    ];

    if (pickup?.factory) {
      const facLat = Number(pickup.factory.latitude);
      const facLng = Number(pickup.factory.longitude);
      list.push({
        id: `factory-${pickup.factory.id}`,
        type: 'factory',
        title: pickup.factory.name || 'Partner Factory Hub',
        status: 'Processing Hub',
        lat: Number.isFinite(facLat) && facLat !== 0 ? facLat : lat + 0.02,
        lng: Number.isFinite(facLng) && facLng !== 0 ? facLng : lng + 0.02,
      });
    }

    const dLat = Number(pickup?.tracking_lat ?? pickup?.truck_lat ?? pickup?.driver_lat ?? pickup?.driver?.latitude);
    const dLng = Number(pickup?.tracking_lng ?? pickup?.truck_lng ?? pickup?.driver_lng ?? pickup?.driver?.longitude);
    if (Number.isFinite(dLat) && Number.isFinite(dLng) && dLat !== 0 && dLng !== 0) {
      list.push({
        id: `driver-${pickup.id}`,
        type: 'driver',
        title: pickup.driver_name || pickup.driver?.name || 'En Route Logistics Driver',
        status: 'In Transit',
        lat: dLat,
        lng: dLng,
      });
    }

    return list;
  }, [listing, pickup, lat, lng]);

  const openExternalNavigation = () => {
    const osmUrl = getExternalOsmDirectionsUrl(lat, lng);
    window.open(osmUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="relative rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-xs h-72 sm:h-80 w-full group">
      <Map center={[lng, lat]} zoom={13} markers={markers} className="w-full h-full" />

      {/* Floating Info & Directions CTA */}
      <div className="absolute bottom-3 left-3 z-10 flex items-center space-x-2 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 shadow-xs text-xs font-mono">
        <Location01Icon size={14} className="text-emerald-500" />
        <span className="text-zinc-800 dark:text-zinc-200 font-bold">
          {lat.toFixed(4)}°, {lng.toFixed(4)}°
        </span>
        <Button
          onClick={openExternalNavigation}
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-[10px] text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 font-bold ml-2 cursor-pointer"
        >
          <Navigation01Icon size={12} className="mr-1" /> Open Directions
        </Button>
      </div>
    </div>
  );
};
