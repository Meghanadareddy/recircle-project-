import React, { useMemo } from 'react';
import { Map } from '../ui/map';
import type { MapMarker } from '../ui/map';

interface FactoryMapProps {
  factories: any[];
  selectedFactoryId?: number | null;
  onSelectFactory?: (factory: any) => void;
  className?: string;
}

export const FactoryMap: React.FC<FactoryMapProps> = ({
  factories = [],
  selectedFactoryId,
  className = 'w-full h-80 lg:h-full rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-xs',
}) => {
  const selectedFactory = factories.find((f) => f.id === selectedFactoryId);

  const defaultCenter: [number, number] = useMemo(() => {
    if (selectedFactory?.latitude && selectedFactory?.longitude && Number(selectedFactory.latitude) !== 0) {
      return [Number(selectedFactory.longitude), Number(selectedFactory.latitude)];
    }
    const valid = factories.find((f) => f.latitude && f.longitude && Number(f.latitude) !== 0);
    if (valid) {
      return [Number(valid.longitude), Number(valid.latitude)];
    }
    return [78.4867, 17.3850]; // Default Hyderabad/Andhra region
  }, [factories, selectedFactory]);

  const markers = useMemo<MapMarker[]>(() => {
    return factories
      .filter((f) => f.latitude && f.longitude && Number(f.latitude) !== 0)
      .map((f) => ({
        id: String(f.id),
        type: 'factory',
        title: f.name,
        status: f.city ? `${f.city}, ${f.state}` : 'Processing Hub',
        lat: Number(f.latitude),
        lng: Number(f.longitude),
      }));
  }, [factories]);

  const mapKey = useMemo(() => {
    return `${defaultCenter.join(',')}-${markers.map((m) => m.id).join('-')}`;
  }, [defaultCenter, markers]);

  return (
    <div className={`relative ${className}`}>
      <Map
        key={mapKey}
        center={defaultCenter}
        zoom={selectedFactory ? 14 : 11}
        markers={markers}
        showRoute={false}
        className="w-full h-full"
      />
    </div>
  );
};
