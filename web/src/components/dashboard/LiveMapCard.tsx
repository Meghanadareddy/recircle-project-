import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight01Icon,
  DeliveryTruck01Icon,
  FactoryIcon,
  Loading03Icon,
  Location01Icon,
  Location04Icon,
  Recycle01Icon,
  Route01Icon,
  Search01Icon,
} from 'hugeicons-react';
import { factoryApi, pickupApi, wasteApi } from '../../api';
import { getExternalOsmDirectionsUrl } from '../../lib/osm';
import { useAuthStore } from '../../store/authStore';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Map as EcoMap } from '../ui/map';
import type { MapMarker, RouteInfo } from '../ui/map';

type MapLayerFilter = 'all' | 'driver' | 'factory' | 'user' | 'route';
type CoordValue = number | string | null | undefined;

interface FactoryLike {
  id: number | string;
  name?: string;
  city?: string;
  state?: string;
  rating?: number | string;
  is_verified?: boolean;
  latitude?: CoordValue;
  longitude?: CoordValue;
}

interface ListingLike {
  id: number | string;
  title?: string;
  quantity_kg?: number | string;
  status?: string;
  pickup_latitude?: CoordValue;
  pickup_longitude?: CoordValue;
  pickup_lat?: CoordValue;
  pickup_lng?: CoordValue;
  latitude?: CoordValue;
  longitude?: CoordValue;
}

interface DriverLike {
  name?: string;
  vehicle_number?: string;
  latitude?: CoordValue;
  longitude?: CoordValue;
  speed?: number;
  heading?: number;
}

interface PickupLike {
  id: number | string;
  status?: string;
  factory_id?: number | string;
  factory?: FactoryLike | null;
  listing?: ListingLike | null;
  waste_listing?: ListingLike | null;
  pickup?: { latitude?: CoordValue; longitude?: CoordValue } | null;
  driver?: DriverLike | null;
  driver_name?: string;
  vehicle_number?: string;
  tracking_lat?: CoordValue;
  tracking_lng?: CoordValue;
  truck_lat?: CoordValue;
  truck_lng?: CoordValue;
  latitude?: CoordValue;
  longitude?: CoordValue;
}

interface TrackingSnapshot {
  driver?: DriverLike | null;
}

interface UserLocationFields {
  latitude?: CoordValue;
  longitude?: CoordValue;
}

interface MarkerMetadata {
  marker: MapMarker;
  actionLabel?: string;
  actionPath?: string;
}

interface LiveMapCardProps {
  pickups?: PickupLike[];
  listings?: ListingLike[];
  factories?: FactoryLike[];
  mode?: 'user' | 'factory';
  className?: string;
}

const DEFAULT_CENTER: [number, number] = [78.4867, 17.385];
const ACTIVE_PICKUP_STATUSES = new Set([
  'in_transit',
  'arrived',
  'driver_assigned',
  'scheduled',
  'accepted',
  'requested',
  'pending',
]);

function parseValidCoord(latRaw: CoordValue, lngRaw: CoordValue): { lat: number; lng: number } | null {
  if (latRaw == null || lngRaw == null) return null;
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat === 0 ||
    lng === 0 ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return null;
  }
  return { lat, lng };
}

function formatStatusLabel(raw?: string): string {
  if (!raw) return 'Active';
  return raw
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const LiveMapCard: React.FC<LiveMapCardProps> = ({
  pickups: propPickups,
  listings: propListings,
  factories: propFactories,
  mode = 'user',
  className = '',
}) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const userWithCoords = user as (typeof user & UserLocationFields) | null;

  const [layerFilter, setLayerFilter] = useState<MapLayerFilter>('all');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [customSelectedLoc, setCustomSelectedLoc] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [userGps, setUserGps] = useState<{ lat: number; lng: number } | null>(() =>
    parseValidCoord(userWithCoords?.latitude, userWithCoords?.longitude)
  );
  const [isLocating, setIsLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  // Fetch factories when not supplied via props
  const { data: fetchedFactories = [], isLoading: isFactoriesLoading } = useQuery<FactoryLike[]>({
    queryKey: ['live-map-factories'],
    queryFn: async () => {
      const res = await factoryApi.getFactories({ limit: 50 });
      return Array.isArray(res?.data) ? (res.data as FactoryLike[]) : [];
    },
    enabled: propFactories === undefined,
    staleTime: 30_000,
  });

  // Fetch pickups when not supplied via props
  const { data: fetchedPickups = [] } = useQuery<PickupLike[]>({
    queryKey: ['live-map-pickups'],
    queryFn: async () => {
      const res = await pickupApi.getPickups({ limit: 25 });
      return Array.isArray(res?.data) ? (res.data as unknown as PickupLike[]) : [];
    },
    enabled: propPickups === undefined,
    refetchInterval: 15_000,
  });

  // Fetch listings for user dashboard if not passed
  const { data: fetchedListings = [] } = useQuery<ListingLike[]>({
    queryKey: ['live-map-listings'],
    queryFn: async () => {
      const res = await wasteApi.getMyListings({ limit: 25 });
      return Array.isArray(res?.data) ? (res.data as ListingLike[]) : [];
    },
    enabled: propListings === undefined && mode === 'user',
    staleTime: 30_000,
  });

  // For factory operators, also include their own factory
  const { data: myFactory } = useQuery<FactoryLike | null>({
    queryKey: ['live-map-my-factory'],
    queryFn: async () => {
      try {
        const res = await factoryApi.getMyFactory();
        return (res?.data as FactoryLike) || null;
      } catch {
        return null;
      }
    },
    enabled: mode === 'factory',
    staleTime: 60_000,
  });

  const factories = propFactories ?? fetchedFactories;
  const pickups = propPickups ?? fetchedPickups;
  const listings = propListings ?? fetchedListings;

  // Pick the highest-priority active pickup for live telemetry + route preview
  const primaryActivePickup = useMemo(() => {
    const list = Array.isArray(pickups) ? pickups : [];
    const inTransit = list.find((p) =>
      ['in_transit', 'arrived', 'driver_assigned'].includes(String(p?.status || '').toLowerCase())
    );
    if (inTransit) return inTransit;
    return list.find((p) => ACTIVE_PICKUP_STATUSES.has(String(p?.status || '').toLowerCase())) || null;
  }, [pickups]);

  // Poll live tracking endpoint for the active pickup to get real-time truck GPS
  const { data: liveTrackingSnapshot } = useQuery<TrackingSnapshot | null>({
    queryKey: ['live-map-active-tracking', primaryActivePickup?.id],
    queryFn: async () => {
      if (!primaryActivePickup?.id) return null;
      try {
        const res = await pickupApi.getTrackingData(primaryActivePickup.id);
        const outer = res?.data as { data?: TrackingSnapshot } | TrackingSnapshot | undefined;
        if (outer && typeof outer === 'object' && 'data' in outer && outer.data) {
          return outer.data;
        }
        return (outer as TrackingSnapshot) ?? null;
      } catch {
        return null;
      }
    },
    enabled: Boolean(primaryActivePickup?.id),
    refetchInterval: 10_000,
  });

  // Silently sync browser GPS if permission is already granted
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query || !navigator.geolocation) return;
    let active = true;
    navigator.permissions
      .query({ name: 'geolocation' as PermissionName })
      .then((perm) => {
        if (!active || perm.state !== 'granted') return;
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (!active) return;
            setUserGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          },
          () => {},
          { enableHighAccuracy: true, timeout: 6000 }
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLocateMe = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoNotice('Browser geolocation is unavailable.');
      return;
    }
    setIsLocating(true);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsLocating(false);
      },
      (err) => {
        setGeoNotice(err.message || 'Location permission denied.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 15_000 }
    );
  }, []);

  // Build real markers & metadata from live DB records
  const { metadataMap, driverMarkers, factoryMarkers, pickupMarkers, activeRouteMarkers } = useMemo(() => {
    const meta = new globalThis.Map<string, MarkerMetadata>();
    const drivers: MapMarker[] = [];
    const factoryList: MapMarker[] = [];
    const pickupSites: MapMarker[] = [];
    const seenFactoryIds = new Set<number | string>();
    const seenPickupSiteKeys = new Set<string>();

    const registerMarker = (target: MapMarker[], item: MarkerMetadata) => {
      target.push(item.marker);
      meta.set(item.marker.id, item);
    };

    // 1. Verified & active recycling factories
    const allFactories: FactoryLike[] = [...(Array.isArray(factories) ? factories : [])];
    if (myFactory?.id) {
      allFactories.unshift(myFactory);
    }
    (Array.isArray(pickups) ? pickups : []).forEach((p) => {
      if (p?.factory?.id) allFactories.push(p.factory);
    });

    allFactories.forEach((f) => {
      if (!f?.id || seenFactoryIds.has(f.id)) return;
      const coord = parseValidCoord(f.latitude, f.longitude);
      if (!coord) return;
      seenFactoryIds.add(f.id);

      const ratingText = f.rating ? ` • ★ ${Number(f.rating).toFixed(1)}` : '';
      const verifiedText = f.is_verified ? ' • Verified' : '';
      const locationText = f.city ? `${f.city}${f.state ? `, ${f.state}` : ''}` : 'Recycling Hub';

      registerMarker(factoryList, {
        marker: {
          id: `factory-${f.id}`,
          type: 'factory',
          title: f.name || `Factory #${f.id}`,
          status: `${locationText}${ratingText}${verifiedText}`,
          lat: coord.lat,
          lng: coord.lng,
        },
        actionLabel: 'View Factory',
        actionPath: `/app/factories/${f.id}`,
      });
    });

    // 2. Eco-Fleet Drivers from active pickups + live tracking snapshot
    (Array.isArray(pickups) ? pickups : []).forEach((p) => {
      if (!p?.id) return;
      const isPrimary = primaryActivePickup?.id === p.id;
      const snapshotDriver = isPrimary ? liveTrackingSnapshot?.driver : null;
      const driverCoord = parseValidCoord(
        snapshotDriver?.latitude ?? p.tracking_lat ?? p.truck_lat ?? p.driver?.latitude,
        snapshotDriver?.longitude ?? p.tracking_lng ?? p.truck_lng ?? p.driver?.longitude
      );

      if (driverCoord) {
        const driverName =
          snapshotDriver?.name || p.driver_name || p.driver?.name || 'Eco-Fleet Driver';
        const vehicle =
          snapshotDriver?.vehicle_number || p.vehicle_number || p.driver?.vehicle_number || 'Fleet Truck';
        const statusStr = formatStatusLabel(p.status);

        registerMarker(drivers, {
          marker: {
            id: `driver-pickup-${p.id}`,
            type: 'driver',
            title: `${driverName} (${vehicle})`,
            status: `Pickup #${p.id} • ${statusStr}`,
            lat: driverCoord.lat,
            lng: driverCoord.lng,
            speed: snapshotDriver?.speed ?? undefined,
            heading: snapshotDriver?.heading ?? undefined,
          },
          actionLabel: 'Track Live',
          actionPath: `/app/pickups/${p.id}/live-tracking`,
        });
      }

      // Pickup collection site from pickup record
      const listing = p.listing || p.waste_listing;
      const siteCoord = parseValidCoord(
        listing?.pickup_latitude ?? p.pickup?.latitude ?? p.latitude,
        listing?.pickup_longitude ?? p.pickup?.longitude ?? p.longitude
      );
      if (siteCoord) {
        const key = listing?.id ? `listing-${listing.id}` : `pickup-site-${p.id}`;
        if (!seenPickupSiteKeys.has(key)) {
          seenPickupSiteKeys.add(key);
          registerMarker(pickupSites, {
            marker: {
              id: key,
              type: 'user',
              title: listing?.title || `Pickup #${p.id}`,
              status: `${listing?.quantity_kg ? `${listing.quantity_kg} kg • ` : ''}${formatStatusLabel(p.status)}`,
              lat: siteCoord.lat,
              lng: siteCoord.lng,
            },
            actionLabel: 'Track Pickup',
            actionPath: `/app/pickups/${p.id}/live-tracking`,
          });
        }
      }
    });

    // 3. Active waste listings (sites awaiting dispatch)
    (Array.isArray(listings) ? listings : []).forEach((l) => {
      if (!l?.id) return;
      const key = `listing-${l.id}`;
      if (seenPickupSiteKeys.has(key)) return;
      const coord = parseValidCoord(
        l.pickup_latitude ?? l.pickup_lat ?? l.latitude,
        l.pickup_longitude ?? l.pickup_lng ?? l.longitude
      );
      if (!coord) return;
      seenPickupSiteKeys.add(key);

      registerMarker(pickupSites, {
        marker: {
          id: key,
          type: 'user',
          title: l.title || `Waste Listing #${l.id}`,
          status: `${l.quantity_kg || 0} kg • ${formatStatusLabel(l.status)}`,
          lat: coord.lat,
          lng: coord.lng,
        },
        actionLabel: 'View Listing',
        actionPath: `/app/recycling/listings/${l.id}`,
      });
    });

    // 4. User current GPS pin (if available)
    if (userGps) {
      registerMarker(pickupSites, {
        marker: {
          id: 'user-current-gps',
          type: 'user',
          title: 'Your Location',
          status: 'Live Device GPS',
          lat: userGps.lat,
          lng: userGps.lng,
        },
      });
    }

    // 4b. User-searched or map-clicked custom location
    if (customSelectedLoc) {
      registerMarker(pickupSites, {
        marker: {
          id: 'selected-custom-location',
          type: 'user',
          title: customSelectedLoc.label,
          status: 'Selected Location',
          lat: customSelectedLoc.lat,
          lng: customSelectedLoc.lng,
        },
      });
    }

    // 5. Dedicated route markers for the primary active pickup (driver -> pickup site -> factory)
    const routeList: MapMarker[] = [];
    if (primaryActivePickup?.id) {
      const driverMarker = drivers.find((d) => d.id === `driver-pickup-${primaryActivePickup.id}`);
      if (driverMarker) routeList.push(driverMarker);

      const listing = primaryActivePickup.listing || primaryActivePickup.waste_listing;
      const pickupKey = listing?.id
        ? `listing-${listing.id}`
        : `pickup-site-${primaryActivePickup.id}`;
      const siteMarker = pickupSites.find((s) => s.id === pickupKey);
      if (siteMarker) routeList.push(siteMarker);

      const facId = primaryActivePickup.factory?.id ?? primaryActivePickup.factory_id;
      if (facId) {
        const facMarker = factoryList.find((f) => f.id === `factory-${facId}`);
        if (facMarker) routeList.push(facMarker);
      }
    }

    return {
      metadataMap: meta,
      driverMarkers: drivers,
      factoryMarkers: factoryList,
      pickupMarkers: pickupSites,
      activeRouteMarkers: routeList,
    };
  }, [factories, myFactory, pickups, listings, userGps, customSelectedLoc, primaryActivePickup, liveTrackingSnapshot]);

  const allMarkers = useMemo(
    () => [...driverMarkers, ...factoryMarkers, ...pickupMarkers],
    [driverMarkers, factoryMarkers, pickupMarkers]
  );

  const canShowRoute = activeRouteMarkers.length >= 2;
  const effectiveFilter: MapLayerFilter =
    layerFilter === 'route' && !canShowRoute ? 'all' : layerFilter;
  const isRouteMode = effectiveFilter === 'route' && canShowRoute;

  const visibleMarkers = useMemo(() => {
    switch (effectiveFilter) {
      case 'driver':
        return driverMarkers;
      case 'factory':
        return factoryMarkers;
      case 'user':
        return pickupMarkers;
      case 'route':
        return activeRouteMarkers;
      default:
        return allMarkers;
    }
  }, [effectiveFilter, driverMarkers, factoryMarkers, pickupMarkers, activeRouteMarkers, allMarkers]);

  const mapCenter = useMemo<[number, number]>(() => {
    if (visibleMarkers.length > 0) {
      return [visibleMarkers[0].lng, visibleMarkers[0].lat];
    }
    if (userGps) {
      return [userGps.lng, userGps.lat];
    }
    return DEFAULT_CENTER;
  }, [visibleMarkers, userGps]);

  const selectedMeta = selectedMarkerId ? metadataMap.get(selectedMarkerId) : null;

  const handleMarkerClick = useCallback((marker: MapMarker) => {
    setSelectedMarkerId(marker.id);
  }, []);

  const handleLocationSelect = useCallback((lat: number, lng: number, label?: string) => {
    setCustomSelectedLoc({
      lat,
      lng,
      label: label ? label.split(',')[0] : 'Selected Pin',
    });
    setSelectedMarkerId('selected-custom-location');
  }, []);

  const handleRouteInfo = useCallback((info: RouteInfo) => {
    setRouteInfo(info);
  }, []);

  const filterButtons: { key: MapLayerFilter; label: string; count: number; dotClass: string }[] = [
    { key: 'all', label: 'All', count: allMarkers.length, dotClass: 'bg-zinc-400' },
    { key: 'driver', label: 'Drivers', count: driverMarkers.length, dotClass: 'bg-emerald-500' },
    { key: 'factory', label: 'Factories', count: factoryMarkers.length, dotClass: 'bg-rose-500' },
    { key: 'user', label: 'Pickups', count: pickupMarkers.length, dotClass: 'bg-blue-500' },
  ];

  return (
    <Card className={`p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3.5 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800/80 pb-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Location01Icon size={18} className="text-emerald-500" />
            <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight">
              Live Eco-Fleet & Factory Map
            </h3>
            <Badge
              variant="outline"
              className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1.5 inline-block" />
              LIVE TELEMETRY
            </Badge>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time tracking of pickup drivers, active routes, and verified recycling hubs.
          </p>
        </div>

        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={handleLocateMe}
          disabled={isLocating}
          className="text-xs border-zinc-300 dark:border-zinc-700 shrink-0 self-start sm:self-center"
        >
          {isLocating ? (
            <Loading03Icon size={13} className="mr-1.5 animate-spin text-emerald-500" />
          ) : (
            <Location04Icon size={13} className="mr-1.5 text-emerald-500" />
          )}
          {userGps ? 'Update GPS' : 'Locate Me'}
        </Button>
      </div>

      {/* Filter & Legend Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((btn) => {
            const active = effectiveFilter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => {
                  if (btn.key !== 'route') setRouteInfo(null);
                  setLayerFilter(btn.key);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-semibold'
                    : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${btn.dotClass}`} />
                <span>{btn.label}</span>
                <span className="font-mono text-[10px] opacity-75">({btn.count})</span>
              </button>
            );
          })}

          {canShowRoute && (
            <button
              type="button"
              onClick={() => {
                if (isRouteMode) setRouteInfo(null);
                setLayerFilter(isRouteMode ? 'all' : 'route');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                isRouteMode
                  ? 'bg-emerald-600 border-emerald-600 text-white font-semibold'
                  : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-emerald-500/40'
              }`}
            >
              <Route01Icon size={12} />
              <span>Active Route</span>
            </button>
          )}
        </div>

        {isRouteMode && routeInfo && (
          <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md">
            <span>{routeInfo.distance_km} km</span>
            <span>•</span>
            <span>{Math.round(routeInfo.duration_min)} min ETA</span>
          </div>
        )}
      </div>

      {/* Interactive Map Container */}
      <div className="relative h-72 sm:h-80 w-full rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800">
        <EcoMap
          center={mapCenter}
          zoom={userGps && visibleMarkers.length <= 1 ? 13 : 11}
          markers={visibleMarkers}
          showRoute={isRouteMode}
          showSearch
          onRouteInfo={handleRouteInfo}
          onMarkerClick={handleMarkerClick}
          onLocationSelect={handleLocationSelect}
          className="h-full w-full relative"
        />

        {/* Helpful non-blocking telemetry banner when no markers are in DB yet */}
        {!isFactoriesLoading && allMarkers.length === 0 && (
          <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-sm text-xs">
            <span className="text-zinc-600 dark:text-zinc-300">
              {geoNotice || 'No factories or pickup pins added yet. Locate yourself or explore hubs.'}
            </span>
            <div className="flex items-center gap-1.5">
              {mode === 'user' ? (
                <>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => navigate('/app/factories')}
                    className="h-7 text-[11px]"
                  >
                    <Search01Icon size={12} className="mr-1 text-emerald-500" />
                    Factories
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    onClick={() => navigate('/app/recycling/create-listing')}
                    className="h-7 text-[11px] bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    <Recycle01Icon size={12} className="mr-1" />
                    Post Waste
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => navigate('/factory/marketplace')}
                  className="h-7 text-[11px]"
                >
                  <FactoryIcon size={12} className="mr-1 text-emerald-500" />
                  Waste Marketplace
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Selected Marker Detail Footer */}
      {selectedMeta && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {selectedMeta.marker.type === 'driver' ? (
              <DeliveryTruck01Icon size={15} className="text-emerald-500 shrink-0" />
            ) : selectedMeta.marker.type === 'factory' ? (
              <FactoryIcon size={15} className="text-rose-500 shrink-0" />
            ) : (
              <Location01Icon size={15} className="text-blue-500 shrink-0" />
            )}
            <div className="truncate">
              <span className="font-semibold text-zinc-900 dark:text-white">
                {selectedMeta.marker.title}
              </span>
              <span className="text-zinc-500 dark:text-zinc-400 ml-2">
                {selectedMeta.marker.status}
              </span>
              <span className="font-mono text-[10px] text-zinc-400 ml-2">
                ({selectedMeta.marker.lat.toFixed(5)}°, {selectedMeta.marker.lng.toFixed(5)}°)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={getExternalOsmDirectionsUrl(
                selectedMeta.marker.lat,
                selectedMeta.marker.lng,
                userGps?.lat,
                userGps?.lng
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center h-7 px-2.5 rounded-md border border-emerald-500/30 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
            >
              Navigate ↗
            </a>
            {selectedMeta.actionPath && selectedMeta.actionLabel && (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => navigate(selectedMeta.actionPath!)}
                className="h-7 text-[11px] shrink-0"
              >
                {selectedMeta.actionLabel}
                <ArrowRight01Icon size={12} className="ml-1" />
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};
