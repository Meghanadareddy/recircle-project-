import React, { useState } from 'react';
import { Location01Icon, Target01Icon, Loading03Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AddressSearch, type SearchResult } from '../upload/AddressSearch';
import { toast } from 'react-hot-toast';

interface AddressFormSectionProps {
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  onAddressChange: (address: string, lat?: number | null, lng?: number | null) => void;
}

export const AddressFormSection: React.FC<AddressFormSectionProps> = ({
  address,
  latitude,
  longitude,
  onAddressChange,
}) => {
  const [isDetecting, setIsDetecting] = useState(false);

  const handleSelectResult = (res: SearchResult) => {
    onAddressChange(res.display_name, res.lat, res.lng);
    toast.success('Address and GPS coordinates updated!');
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      toast.error('GPS geolocation is not supported by your browser.');
      return;
    }

    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        try {
          // Reverse geocoding via OpenStreetMap Nominatim
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
            { headers: { 'User-Agent': 'ReCircleWastePlatform/1.0' } }
          );

          if (response.ok) {
            const data = await response.json();
            const formattedAddress = data.display_name || `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
            onAddressChange(formattedAddress, lat, lng);
            toast.success('GPS Location detected and reverse-geocoded!');
          } else {
            onAddressChange(address || `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`, lat, lng);
            toast.success('GPS Location coordinates captured!');
          }
        } catch {
          onAddressChange(address || `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`, lat, lng);
          toast.success('GPS Location coordinates captured!');
        } finally {
          setIsDetecting(false);
        }
      },
      (err) => {
        setIsDetecting(false);
        toast.error(`Geolocation error: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3 flex-wrap gap-2">
        <div className="flex items-center space-x-2">
          <Location01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Organization & Delivery Address
          </h3>
        </div>

        <Button
          type="button"
          onClick={handleDetectGPS}
          disabled={isDetecting}
          variant="outline"
          size="sm"
          className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 text-[11px] font-bold cursor-pointer h-8"
        >
          {isDetecting ? (
            <Loading03Icon size={14} className="mr-1.5 animate-spin" />
          ) : (
            <Target01Icon size={14} className="mr-1.5 text-emerald-500" />
          )}
          {isDetecting ? 'Detecting GPS...' : 'Detect My Location'}
        </Button>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] text-zinc-400 uppercase font-bold flex items-center justify-between">
          <span>Search Address & Location Suggestions</span>
          {latitude && longitude && (
            <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-400 font-mono">
              {Number(latitude).toFixed(4)}° N, {Number(longitude).toFixed(4)}° E
            </Badge>
          )}
        </label>

        {/* Real-Time Address Search & Autocomplete Dropdown */}
        <AddressSearch
          onSelectResult={handleSelectResult}
          placeholder={address || 'Type street, city, state or postal code (e.g. Tellapur)...'}
        />

        {address && (
          <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-xs space-y-1">
            <span className="text-[10px] text-zinc-400 uppercase font-bold block">Current Saved Address</span>
            <p className="font-semibold text-zinc-900 dark:text-white leading-relaxed">{address}</p>
          </div>
        )}
      </div>
    </Card>
  );
};
