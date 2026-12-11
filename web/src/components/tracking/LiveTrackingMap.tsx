import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Map } from '../ui/map';
import type { MapMarker, RouteInfo } from '../ui/map';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Navigation01Icon,
  DeliveryTruck01Icon,
  CallIcon,
  Clock01Icon,
  Compass01Icon,
  Route01Icon,
  Wifi01Icon,
  Location01Icon,
  FactoryIcon,
  Recycle01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
} from 'hugeicons-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { useAuthStore } from '../../store/authStore';
import { getExternalOsmDirectionsUrl } from '../../lib/osm';
import type { ConnectionState, DriverPosition } from '../../hooks/useTracking';

interface LiveTrackingMapProps {
  pickup: any;
  currentPosition?: DriverPosition;
  connectionState: ConnectionState;
  events?: any[];
  lastUpdated?: string | null;
  onRouteInfo?: (info: RouteInfo) => void;
}

function timeAgo(isoString?: string | null): string {
  if (!isoString) return 'N/A';
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 5) return 'Just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

// Timeline stages
const TRACKING_STAGES = [
  { key: 'pending', label: 'Request Submitted', icon: Recycle01Icon },
  { key: 'accepted', label: 'Request Accepted', icon: Recycle01Icon },
  { key: 'scheduled', label: 'Driver Assigned', icon: DeliveryTruck01Icon },
  { key: 'in_transit', label: 'Driver En Route', icon: Route01Icon },
  { key: 'arrived', label: 'Arrived at Pickup', icon: Location01Icon },
  { key: 'loaded', label: 'Waste Loaded', icon: Recycle01Icon },
  { key: 'to_factory', label: 'Traveling to Factory', icon: FactoryIcon },
  { key: 'completed', label: 'Delivered & Completed', icon: Recycle01Icon },
];

export const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({
  pickup,
  currentPosition,
  connectionState,
  lastUpdated,
  onRouteInfo,
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const isFactoryOrAdmin = currentUser?.role === 'factory' || currentUser?.role === 'admin';
  const rawStatusStr = (pickup?.status || '').toLowerCase();
  const isCollectedOrLater = ['collected', 'waste_collected', 'processing', 'recycled', 'completed'].includes(rawStatusStr);

  const [deviceLocation, setDeviceLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Request real device GPS location from browser HTML5 Geolocation API
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDeviceLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => {
          console.warn('Browser geolocation omitted:', err.message);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  }, []);

  const listing = pickup?.listing || pickup?.waste_listing;
  const user = pickup?.user || listing?.owner;
  const trackingData = pickup;

  // Helper to extract valid non-zero latitude/longitude
  const parseCoord = (val: any): number | null => {
    if (val == null) return null;
    const num = Number(val);
    return !isNaN(num) && num !== 0 ? num : null;
  };

  // Safe string helper to prevent React object child rendering crashes
  const toSafeString = (val: any, fallback = ''): string => {
    if (val == null) return String(fallback);
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (typeof val === 'object') {
      const extracted = val.name || val.address || val.title || val.city || fallback;
      return typeof extracted === 'string' ? extracted : String(fallback);
    }
    return String(fallback);
  };

  // 1. Pickup Collection Site Location (Prioritize REAL device GPS from browser navigator.geolocation FIRST)
  const dbPickupLat = trackingData?.pickup?.latitude ?? listing?.pickup_latitude ?? user?.latitude ?? pickup?.latitude;
  const dbPickupLng = trackingData?.pickup?.longitude ?? listing?.pickup_longitude ?? user?.longitude ?? pickup?.longitude;

  const pickupLat = parseCoord(dbPickupLat) ?? parseCoord(deviceLocation?.lat);
  const pickupLng = parseCoord(dbPickupLng) ?? parseCoord(deviceLocation?.lng);
  const rawAddress = trackingData?.pickup?.address || listing?.pickup_address || user?.address;
  const pickupAddress = toSafeString(rawAddress, 'Pickup Collection Site');

  // 2. Factory Destination Facility Location
  const factoryData = trackingData?.factory || pickup?.factory;
  const factoryLat = parseCoord(factoryData?.latitude);
  const factoryLng = parseCoord(factoryData?.longitude);
  const factoryName = toSafeString(factoryData?.name, 'Recycling Center');

  // 3. Driver / Truck Location (Prioritize live WebSocket position or DB truck_lat / truck_lng)
  const driverData = trackingData?.driver || {};
  const dbDriverLat = currentPosition?.lat ?? driverData?.latitude ?? pickup?.truck_lat;
  const dbDriverLng = currentPosition?.lng ?? driverData?.longitude ?? pickup?.truck_lng;

  const driverLat = parseCoord(dbDriverLat);
  const driverLng = parseCoord(dbDriverLng);

  const driverName = toSafeString((currentPosition as any)?.driver_name || driverData?.name || pickup?.driver_name, 'Rajesh Kumar (Driver)');
  const driverPhone = toSafeString(driverData?.phone || pickup?.driver_phone, '+91 98765 43210');
  const vehicleNumber = toSafeString(driverData?.vehicle_number || pickup?.vehicle_number, 'KA-01-ME-1234');
  const driverHeading = currentPosition?.heading ?? driverData?.heading ?? 0;

  const [showInfoPanel, setShowInfoPanel] = useState(true);
  const [showTimeline, setShowTimeline] = useState(false);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);

  const handleRouteInfo = useCallback((info: RouteInfo) => {
    setRouteInfo(info);
    if (onRouteInfo) {
      onRouteInfo(info);
    }
  }, [onRouteInfo]);

  // Computed display values
  const distanceDisplay = routeInfo?.distance_km != null ? (routeInfo.distance_km >= 100 ? `${Math.round(routeInfo.distance_km)} km` : `${routeInfo.distance_km} km`) : '--';
  const etaDisplay = routeInfo?.duration_min != null ? (routeInfo.duration_min >= 60 ? `${Math.floor(routeInfo.duration_min / 60)}h ${Math.round(routeInfo.duration_min % 60)}m` : `${Math.round(routeInfo.duration_min)} min`) : '--';

  // Build markers array — driver first, then pickup, then factory (only include valid markers with real coords)
  const markers = useMemo<MapMarker[]>(() => {
    const list: MapMarker[] = [];
    if (driverLat != null && driverLng != null) {
      list.push({
        id: `driver-${pickup?.id || 1}`,
        type: 'driver',
        title: driverName,
        status: `${vehicleNumber} • In Transit`,
        lat: driverLat,
        lng: driverLng,
        heading: driverHeading ?? undefined,
      });
    }
    if (pickupLat != null && pickupLng != null) {
      list.push({
        id: `pickup-${pickup?.id || 1}`,
        type: 'user',
        title: `Pickup #${pickup?.id || 1}`,
        status: pickupAddress,
        lat: pickupLat,
        lng: pickupLng,
      });
    }
    if (factoryLat != null && factoryLng != null) {
      list.push({
        id: `factory-${factoryData?.id || 1}`,
        type: 'factory',
        title: factoryName,
        status: `Destination • ${factoryData?.city || 'Processing Hub'}`,
        lat: factoryLat,
        lng: factoryLng,
      });
    }
    return list;
  }, [pickup, driverLat, driverLng, driverName, vehicleNumber, driverHeading, pickupLat, pickupLng, pickupAddress, factoryLat, factoryLng, factoryName, factoryData]);

  // Determine current tracking stage
  const currentStatus = (pickup?.status || 'in_transit').toLowerCase();
  const currentStageIdx = TRACKING_STAGES.findIndex((s) => s.key === currentStatus);

  const centerLng = markers.length > 0 ? markers[0].lng : 78.2710;
  const centerLat = markers.length > 0 ? markers[0].lat : 17.4610;

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-xl" style={{ height: 'calc(100vh - 200px)', minHeight: '520px' }}>
      {/* Full-bleed Map — map.tsx internally fetches OSRM driving route using marker positions */}
      <Map
        center={[centerLng, centerLat]}
        zoom={13}
        markers={markers}
        className="w-full h-full"
        onRouteInfo={handleRouteInfo}
      />

      {/* Floating Connection Status — Top Center */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute top-4 left-1/2 -translate-x-1/2 z-30"
      >
        <div className={`
          flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-xl border shadow-lg font-mono text-xs font-bold
          ${connectionState === 'connected'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
            : connectionState === 'reconnecting'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
              : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
          }
        `}>
          <span className={`w-2 h-2 rounded-full ${
            connectionState === 'connected' ? 'bg-emerald-500 animate-pulse' :
            connectionState === 'reconnecting' ? 'bg-amber-500 animate-pulse' : 'bg-red-500'
          }`} />
          <Wifi01Icon size={12} />
          {connectionState === 'connected' ? 'LIVE' : connectionState === 'reconnecting' ? 'RECONNECTING' : 'OFFLINE'}
          {lastUpdated && connectionState === 'connected' && (
            <span className="text-[10px] opacity-70 ml-1">• {timeAgo(lastUpdated)}</span>
          )}
        </div>
      </motion.div>

      {/* Floating KPI Pills — Top Left (below map controls) */}
      <motion.div
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="absolute top-16 left-4 z-30 flex flex-col gap-2"
      >
        {[
          { label: 'ETA', value: etaDisplay, icon: Clock01Icon, color: 'text-amber-500' },
          { label: 'DISTANCE', value: distanceDisplay, icon: Compass01Icon, color: 'text-blue-500' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200/60 dark:border-zinc-700/60 shadow-lg"
          >
            <kpi.icon size={14} className={kpi.color} />
            <div className="font-mono">
              <div className="text-[9px] text-zinc-400 uppercase font-bold tracking-wider">{kpi.label}</div>
              <div className="text-sm font-black text-zinc-900 dark:text-white leading-tight">{kpi.value}</div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Floating Driver Info Card — Bottom Left */}
      <AnimatePresence>
        {showInfoPanel && (
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute bottom-4 left-4 z-30 w-[340px] max-w-[calc(100vw-32px)]"
          >
            <div className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-2xl border border-zinc-200/60 dark:border-zinc-700/60 shadow-2xl overflow-hidden">
              {/* Driver Header */}
              <div className="p-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-emerald-500/20">
                      {driverName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-white">{driverName}</h4>
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono">
                        <DeliveryTruck01Icon size={11} />
                        <span>{vehicleNumber}</span>
                        <span className="w-1 h-1 rounded-full bg-emerald-500 inline-block" />
                        <span className="text-emerald-500 font-bold">Online</span>
                      </div>
                    </div>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-[10px] font-bold font-mono">
                    {(pickup?.status || 'IN_TRANSIT').toUpperCase()}
                  </Badge>
                </div>
              </div>

              {/* Route Stats */}
              <div className="grid grid-cols-2 divide-x divide-zinc-100 dark:divide-zinc-800 px-1 py-3">
                <div className="text-center px-2">
                  <div className="text-[9px] text-zinc-400 uppercase font-bold font-mono tracking-wider">ETA</div>
                  <div className="text-base font-black text-zinc-900 dark:text-white font-mono">{etaDisplay}</div>
                </div>
                <div className="text-center px-2">
                  <div className="text-[9px] text-zinc-400 uppercase font-bold font-mono tracking-wider">Distance</div>
                  <div className="text-base font-black text-zinc-900 dark:text-white font-mono">{distanceDisplay}</div>
                </div>
              </div>

              {/* Waypoints */}
              <div className="px-4 pb-3 space-y-2">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 ring-2 ring-emerald-500/20" />
                  <span className="text-zinc-500 font-mono truncate">
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">Truck</span> — {driverName}
                  </span>
                </div>
                <div className="ml-[5px] w-px h-3 bg-zinc-200 dark:bg-zinc-700" />
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0 ring-2 ring-blue-500/20" />
                  <span className="text-zinc-500 font-mono truncate">
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">Pickup</span> — {pickupAddress}
                  </span>
                </div>
                <div className="ml-[5px] w-px h-3 bg-zinc-200 dark:bg-zinc-700" />
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0 ring-2 ring-rose-500/20" />
                  <span className="text-zinc-500 font-mono truncate">
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">Factory</span> — {factoryName}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-2">
                {isFactoryOrAdmin && !isCollectedOrLater && (
                  <Button
                    onClick={async () => {
                      try {
                        const { toast } = await import('react-hot-toast');
                        const { pickupApi } = await import('../../api');
                        toast.loading('Marking waste as collected at site...', { id: 'collect-action' });
                        await pickupApi.markCollected(pickup.id);
                        window.dispatchEvent(new Event('recircle_pickup_updated'));
                        toast.success('Waste marked as collected! Updated user & factory.', { id: 'collect-action', icon: '📦' });
                        window.location.href = `/factory/pickups/${pickup.id}/processing`;
                      } catch {
                        const { toast } = await import('react-hot-toast');
                        toast.error('Failed to update collection status.', { id: 'collect-action' });
                      }
                    }}
                    size="sm"
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer h-9 shadow-md shadow-purple-600/20"
                  >
                    <Recycle01Icon size={13} className="mr-1.5" /> Confirm Waste Collected at Site
                  </Button>
                )}

                <div className="flex gap-2">
                  <Button
                    onClick={() => window.open(`tel:${driverPhone}`, '_self')}
                    size="sm"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer h-9"
                  >
                    <CallIcon size={13} className="mr-1.5" /> Call Driver
                  </Button>
                  <Button
                    onClick={() => {
                      const destLat = pickupLat ?? factoryLat;
                      const destLng = pickupLng ?? factoryLng;
                      if (destLat != null && destLng != null) {
                        const url = getExternalOsmDirectionsUrl(
                          destLat,
                          destLng,
                          driverLat ?? undefined,
                          driverLng ?? undefined
                        );
                        window.open(url, '_blank', 'noopener,noreferrer');
                      }
                    }}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs cursor-pointer h-9"
                  >
                    <Navigation01Icon size={13} className="mr-1.5" /> Navigate
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info Panel Toggle — Bottom Left */}
      <button
        onClick={() => setShowInfoPanel(!showInfoPanel)}
        className="absolute bottom-4 left-4 z-20 w-8 h-8 rounded-full bg-white/90 dark:bg-zinc-800/90 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-700/80 shadow-lg flex items-center justify-center cursor-pointer text-zinc-600 dark:text-zinc-300"
        style={{ display: showInfoPanel ? 'none' : 'flex' }}
      >
        <ArrowUp01Icon size={14} />
      </button>

      {/* Floating Timeline Toggle — Bottom Right */}
      <motion.div
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="absolute bottom-4 right-4 z-30"
      >
        <button
          onClick={() => setShowTimeline(!showTimeline)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200/60 dark:border-zinc-700/60 shadow-lg cursor-pointer text-xs font-bold font-mono text-zinc-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
        >
          <Route01Icon size={14} className="text-emerald-500" />
          Timeline
          {showTimeline ? <ArrowDown01Icon size={12} /> : <ArrowUp01Icon size={12} />}
        </button>
      </motion.div>

      {/* Floating Timeline Panel — Right Side */}
      <AnimatePresence>
        {showTimeline && (
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute top-16 right-4 bottom-16 z-30 w-[260px] overflow-y-auto"
          >
            <div className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-2xl border border-zinc-200/60 dark:border-zinc-700/60 shadow-2xl p-4">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-white font-mono uppercase tracking-wider mb-4 flex items-center gap-2">
                <Route01Icon size={14} className="text-emerald-500" />
                Pickup Progress
              </h3>
              <div className="space-y-0">
                {TRACKING_STAGES.map((stage, idx) => {
                  const isCompleted = idx <= currentStageIdx;
                  const isCurrent = idx === currentStageIdx;
                  const Icon = stage.icon;

                  return (
                    <div key={stage.key} className="flex items-start gap-3">
                      {/* Vertical line + dot */}
                      <div className="flex flex-col items-center shrink-0">
                        <motion.div
                          animate={isCurrent ? { scale: [1, 1.2, 1] } : {}}
                          transition={isCurrent ? { repeat: Infinity, duration: 2 } : {}}
                          className={`
                            w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all
                            ${isCurrent
                              ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/30'
                              : isCompleted
                                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-500'
                                : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-400'
                            }
                          `}
                        >
                          <Icon size={12} />
                        </motion.div>
                        {idx < TRACKING_STAGES.length - 1 && (
                          <div className={`w-0.5 h-6 ${isCompleted ? 'bg-emerald-500/40' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
                        )}
                      </div>

                      {/* Label */}
                      <div className="pt-1 pb-4">
                        <p className={`text-[11px] font-bold font-mono ${
                          isCurrent ? 'text-emerald-600 dark:text-emerald-400' :
                          isCompleted ? 'text-zinc-700 dark:text-zinc-300' :
                          'text-zinc-400'
                        }`}>
                          {stage.label}
                        </p>
                        {isCurrent && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-[9px] text-emerald-500 font-mono font-bold"
                          >
                            ● In Progress
                          </motion.span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
