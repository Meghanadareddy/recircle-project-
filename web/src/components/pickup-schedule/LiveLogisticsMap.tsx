import React, { useMemo } from 'react';
import { Map } from '../ui/map';
import type { MapMarker } from '../ui/map';
import { Location01Icon, Navigation01Icon } from 'hugeicons-react';
import { getExternalOsmDirectionsUrl } from '../../lib/osm';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface LiveLogisticsMapProps {
  pickup: any;
}

export const LiveLogisticsMap: React.FC<LiveLogisticsMapProps> = ({ pickup }) => {
  const listing = pickup?.listing || pickup?.waste_listing;
  const user = pickup?.user || listing?.owner;

  // 1. Pickup Location (Waste Listing / User Site Coordinates)
  const pickupLat = Number(listing?.pickup_latitude || user?.latitude || pickup?.latitude || 17.3850);
  const pickupLng = Number(listing?.pickup_longitude || user?.longitude || pickup?.longitude || 78.4867);
  const pickupAddress = listing?.pickup_address || user?.address || 'Pickup Collection Site';

  // 2. Factory Processing Facility Coordinates
  const factoryLat = Number(pickup?.factory?.latitude || (pickupLat + 0.015));
  const factoryLng = Number(pickup?.factory?.longitude || (pickupLng + 0.015));
  const factoryName = pickup?.factory?.name || 'Recycling Processing Center';

  // 3. Truck / Driver Coordinates
  const rawDriverLat = pickup?.tracking_lat ? Number(pickup.tracking_lat) : (pickupLat - 0.008);
  const rawDriverLng = pickup?.tracking_lng ? Number(pickup.tracking_lng) : (pickupLng - 0.008);
  const driverLat = isNaN(rawDriverLat) ? pickupLat - 0.008 : rawDriverLat;
  const driverLng = isNaN(rawDriverLng) ? pickupLng - 0.008 : rawDriverLng;

  const driverName = pickup?.driver_name || pickup?.driver?.name || 'Assigned Driver';
  const vehicleNumber = pickup?.vehicle_number || pickup?.driver?.vehicle_number || 'Truck KA-01-ME-1234';

  const markers = useMemo<MapMarker[]>(() => {
    return [
      {
        id: `driver-${pickup?.id}`,
        type: 'driver',
        title: `Truck (${driverName})`,
        status: `Vehicle: ${vehicleNumber} • Dispatched`,
        lat: driverLat,
        lng: driverLng,
      },
      {
        id: `pickup-${pickup?.id}`,
        type: 'user',
        title: `Pickup Location #${pickup?.id}`,
        status: pickupAddress,
        lat: pickupLat,
        lng: pickupLng,
      },
      {
        id: `factory-${pickup?.factory?.id || 1}`,
        type: 'factory',
        title: factoryName,
        status: 'Destination Processing Facility',
        lat: factoryLat,
        lng: factoryLng,
      },
    ];
  }, [pickup, driverLat, driverLng, driverName, vehicleNumber, pickupLat, pickupLng, pickupAddress, factoryLat, factoryLng, factoryName]);

  const openNavigation = () => {
    const osmUrl = getExternalOsmDirectionsUrl(pickupLat, pickupLng, driverLat, driverLng);
    window.open(osmUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Location01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Live Route & Vehicle Tracking Map
          </h3>
        </div>
        <Button
          onClick={openNavigation}
          variant="outline"
          size="sm"
          className="text-xs font-bold text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 cursor-pointer"
        >
          <Navigation01Icon size={14} className="mr-1.5" /> Navigate Route
        </Button>
      </div>

      <div className="relative rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-xs h-72 sm:h-80 w-full">
        <Map center={[driverLng, driverLat]} zoom={12} markers={markers} className="w-full h-full" />
      </div>
    </Card>
  );
};
