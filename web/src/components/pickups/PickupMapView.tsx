import React, { useMemo } from 'react';
import { Map } from '../ui/map';
import type { MapMarker } from '../ui/map';

interface PickupMapViewProps {
  pickups: any[];
}

export const PickupMapView: React.FC<PickupMapViewProps> = ({ pickups = [] }) => {
  const defaultCenter: [number, number] = [72.8777, 19.076];

  const markers = useMemo<MapMarker[]>(() => {
    return pickups
      .filter((p) => p.latitude && p.longitude)
      .map((p) => ({
        id: `pickup-${p.id}`,
        type: 'driver',
        title: `Pickup #${p.id}`,
        status: p.status || 'Active Logistics',
        lat: Number(p.latitude),
        lng: Number(p.longitude),
      }));
  }, [pickups]);

  return (
    <div className="relative rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-xs h-96 w-full">
      <Map center={defaultCenter} zoom={11} markers={markers} showRoute={false} className="w-full h-full" />
    </div>
  );
};
