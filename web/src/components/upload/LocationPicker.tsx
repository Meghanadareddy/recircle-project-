import React, { useState, useCallback } from 'react';
import {
  CheckmarkCircle02Icon,
  Loading03Icon,
  Location01Icon,
} from 'hugeicons-react';
import { AddressSearch } from './AddressSearch';
import type { SearchResult } from './AddressSearch';
import { InteractiveMap } from './InteractiveMap';

export interface PickupLocationData {
  pickup_address: string;
  pickup_city: string;
  pickup_state: string;
  pickup_pincode: string;
  pickup_latitude: number;
  pickup_longitude: number;
  pickup_district?: string;
  pickup_area?: string;
}

interface LocationPickerProps {
  defaultValues?: Partial<PickupLocationData>;
  onNext: (data: PickupLocationData) => void;
  onBack: () => void;
}

const DEFAULT_CENTER: [number, number] = [72.8777, 19.0760]; // Mumbai default

export const LocationPicker: React.FC<LocationPickerProps> = ({
  defaultValues,
  onNext,
  onBack,
}) => {
  const [address, setAddress] = useState(defaultValues?.pickup_address || '');
  const [city, setCity] = useState(defaultValues?.pickup_city || '');
  const [state, setState] = useState(defaultValues?.pickup_state || '');
  const [pincode, setPincode] = useState(defaultValues?.pickup_pincode || '');
  const [lat, setLat] = useState<number>(defaultValues?.pickup_latitude || DEFAULT_CENTER[1]);
  const [lng, setLng] = useState<number>(defaultValues?.pickup_longitude || DEFAULT_CENTER[0]);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Reverse Geocoding helper via OpenStreetMap Nominatim API
  const handleReverseGeocode = useCallback(async (targetLat: number, targetLng: number) => {
    setIsReverseGeocoding(true);
    setErrorMsg(null);

    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${targetLat}&lon=${targetLng}&addressdetails=1`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'ReCircleWastePlatform/1.0' },
      });

      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const parsedCity = addr.city || addr.town || addr.village || addr.suburb || addr.county || 'Mumbai';
        const parsedState = addr.state || 'Maharashtra';
        const parsedPincode = addr.postcode || '';
        const fullAddress = data.display_name || `${addr.road || ''}, ${parsedCity}, ${parsedState}`;

        setAddress(fullAddress);
        setCity(parsedCity);
        setState(parsedState);
        if (parsedPincode) setPincode(parsedPincode);
      }
    } catch (err) {
      console.warn('Reverse geocoding notice:', err);
    } finally {
      setIsReverseGeocoding(false);
    }
  }, []);

  const handleLocationSelectFromMap = (newLat: number, newLng: number) => {
    setLat(newLat);
    setLng(newLng);
    handleReverseGeocode(newLat, newLng);
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    setLat(result.lat);
    setLng(result.lng);
    setAddress(result.display_name);

    if (result.address) {
      if (result.address.city || result.address.town) setCity(result.address.city || result.address.town || '');
      if (result.address.state) setState(result.address.state);
      if (result.address.postcode) setPincode(result.address.postcode);
    } else {
      handleReverseGeocode(result.lat, result.lng);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!address.trim()) {
      setErrorMsg('Please enter or select a valid pickup street address.');
      return;
    }
    if (!city.trim()) {
      setErrorMsg('Please enter the city for dispatch routing.');
      return;
    }
    if (!lat || !lng) {
      setErrorMsg('Please select a valid location on the map.');
      return;
    }

    onNext({
      pickup_address: address,
      pickup_city: city,
      pickup_state: state,
      pickup_pincode: pincode,
      pickup_latitude: lat,
      pickup_longitude: lng,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
          <Location01Icon size={22} className="text-emerald-500" />
          Pickup Location & Dispatch Address
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Search your address or drag the map pin to set exact GPS coordinates for fleet routing.
        </p>
      </div>

      {/* Address Search Bar */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono">
          Search Pickup Location (Nominatim Autocomplete)
        </label>
        <AddressSearch onSelectResult={handleSelectSearchResult} />
      </div>

      {/* Interactive Map */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-mono">
          <span>Draggable GPS Pin Marker:</span>
          {isReverseGeocoding ? (
            <span className="text-emerald-500 font-semibold flex items-center gap-1">
              <Loading03Icon size={12} className="animate-spin" /> Auto-parsing address...
            </span>
          ) : (
            <span className="font-bold text-zinc-700 dark:text-zinc-300">
              {lat.toFixed(5)}° N, {lng.toFixed(5)}° E
            </span>
          )}
        </div>

        <InteractiveMap
          center={[lng, lat]}
          onLocationSelect={handleLocationSelectFromMap}
        />
      </div>

      {/* Manual Address Fields Grid */}
      <div className="space-y-4 pt-2">
        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
            Full Street Address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Door No., Building name, Industrial Estate, Street..."
            className="w-full px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
              City <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Mumbai"
              className="w-full px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
              State / Province
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g., Maharashtra"
              className="w-full px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
              Postal Code (Pincode)
            </label>
            <input
              type="text"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="e.g., 400001"
              className="w-full px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white font-mono placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 rounded-sm text-xs text-red-700 dark:text-red-300 font-medium">
          {errorMsg}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-sm text-sm font-semibold transition-colors cursor-pointer"
        >
          Back
        </button>

        <button
          type="submit"
          className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-sm text-sm font-semibold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 cursor-pointer"
        >
          Next: Review Summary
          <CheckmarkCircle02Icon size={16} />
        </button>
      </div>
    </form>
  );
};
