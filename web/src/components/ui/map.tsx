import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useThemeStore } from '../../store/themeStore';
import {
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  type OsmSearchResult,
  createLeafletMarkerIcon,
  escapeHtml,
  getExternalOsmDirectionsUrl,
  searchOsmLocations,
} from '../../lib/osm';
import {
  ArrowExpand01Icon,
  ArrowShrink01Icon,
  Add01Icon,
  Remove01Icon,
  Navigation01Icon,
  Search01Icon,
  Loading03Icon,
} from 'hugeicons-react';

export interface MapMarker {
  id: string;
  type: 'driver' | 'factory' | 'user';
  title: string;
  status: string;
  lat: number;
  lng: number;
  heading?: number;
  speed?: number;
}

export interface RouteInfo {
  distance_km: number;
  duration_min: number;
  legs: { from: string; to: string; distance_km: number; duration_min: number }[];
}

interface MapProps {
  markers?: MapMarker[];
  routeCoordinates?: [number, number][];
  showRoute?: boolean;
  showSearch?: boolean;
  showCoordinates?: boolean;
  center?: [number, number]; // [lng, lat]
  zoom?: number;
  className?: string;
  onRecenter?: () => void;
  onRouteInfo?: (info: RouteInfo) => void;
  onMarkerClick?: (marker: MapMarker) => void;
  onLocationSelect?: (lat: number, lng: number, label?: string) => void;
}

const DEFAULT_CENTER: [number, number] = [78.4867, 17.385];

const BTN_BASE =
  'w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-150 cursor-pointer';
const BTN_DEFAULT = `${BTN_BASE} bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-700/80 shadow-md hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200`;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export const Map: React.FC<MapProps> = ({
  markers: propMarkers,
  routeCoordinates,
  showRoute = true,
  showSearch = false,
  showCoordinates = true,
  center = DEFAULT_CENTER,
  zoom = 12,
  className = 'h-full w-full relative',
  onRecenter,
  onRouteInfo,
  onMarkerClick,
  onLocationSelect,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerMapRef = useRef<globalThis.Map<string, L.Marker>>(new globalThis.Map());
  const markerDataMapRef = useRef<globalThis.Map<string, MapMarker>>(new globalThis.Map());
  const routeLayersRef = useRef<L.Polyline[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const initialCenterRef = useRef(center);
  const initialZoomRef = useRef(zoom);

  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  const [mapReady, setMapReady] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [userLocationMarker, setUserLocationMarker] = useState<MapMarker | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [displayCoords, setDisplayCoords] = useState<{ lat: number; lng: number }>({
    lat: center[1],
    lng: center[0],
  });

  // Optional search state (OpenStreetMap Nominatim)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<OsmSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchedMarker, setSearchedMarker] = useState<MapMarker | null>(null);

  const lastFittedKeyRef = useRef<string>('');
  const lastCenterKeyRef = useRef<string>(`${center[0]},${center[1]},${zoom}`);
  const lastFetchedWaypointsRef = useRef<string>('');
  const cachedRoadCoordsRef = useRef<[number, number][] | null>(null);

  const onMarkerClickRef = useRef(onMarkerClick);
  const onLocationSelectRef = useRef(onLocationSelect);
  const onRouteInfoRef = useRef(onRouteInfo);

  useEffect(() => {
    onMarkerClickRef.current = onMarkerClick;
    onLocationSelectRef.current = onLocationSelect;
    onRouteInfoRef.current = onRouteInfo;
  }, [onMarkerClick, onLocationSelect, onRouteInfo]);

  // Inject marker pulse animation once
  useEffect(() => {
    if (!document.getElementById('map-pulse-css')) {
      const style = document.createElement('style');
      style.id = 'map-pulse-css';
      style.textContent = `
        @keyframes markerPulse {
          0% { transform: scale(1); opacity: 0.45; }
          70% { transform: scale(2); opacity: 0; }
          100% { transform: scale(2.4); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // 1. Initialize Leaflet Map with OpenStreetMap tiles
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const markerLayers = markerLayerMapRef.current;
    const markerData = markerDataMapRef.current;

    const map = L.map(mapContainerRef.current, {
      center: [initialCenterRef.current[1], initialCenterRef.current[0]],
      zoom: initialZoomRef.current,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    map.on('moveend', () => {
      const c = map.getCenter();
      setDisplayCoords({ lat: c.lat, lng: c.lng });
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!onLocationSelectRef.current) return;
      const { lat, lng } = e.latlng;
      setDisplayCoords({ lat, lng });
      onLocationSelectRef.current(lat, lng);
    });

    mapRef.current = map;
    setMapReady(true);

    const timer = setTimeout(() => map.invalidateSize(), 200);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => map.invalidateSize())
        : null;
    resizeObserver?.observe(mapContainerRef.current);

    return () => {
      clearTimeout(timer);
      resizeObserver?.disconnect();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      map.remove();
      mapRef.current = null;
      markerLayers.clear();
      markerData.clear();
      routeLayersRef.current = [];
      setMapReady(false);
    };
  }, []);

  // Debounced OpenStreetMap search
  useEffect(() => {
    if (!showSearch || searchQuery.trim().length < 3) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchOsmLocations(searchQuery, 5);
      if (!cancelled) {
        setSearchResults(results);
        setIsSearching(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, showSearch]);

  const mergedMarkers = useMemo<MapMarker[]>(() => {
    const base = propMarkers ? [...propMarkers] : [];
    if (searchedMarker && !base.some((m) => m.id === searchedMarker.id)) {
      base.unshift(searchedMarker);
    }
    if (userLocationMarker && !base.some((m) => m.id === userLocationMarker.id)) {
      base.unshift(userLocationMarker);
    }
    return base;
  }, [propMarkers, searchedMarker, userLocationMarker]);

  const activeMarkers = useMemo(
    () =>
      mergedMarkers.filter(
        (m): m is MapMarker =>
          Boolean(
            m &&
              m.id &&
              typeof m.lat === 'number' &&
              typeof m.lng === 'number' &&
              Number.isFinite(m.lat) &&
              Number.isFinite(m.lng) &&
              m.lat !== 0 &&
              m.lng !== 0
          )
      ),
    [mergedMarkers]
  );

  // 2. Sync markers and popups
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const buildPopupHtml = (m: MapMarker) => {
      const typeLabel =
        m.type === 'driver'
          ? 'LOGISTICS DRIVER'
          : m.type === 'factory'
            ? 'RECYCLING FACTORY'
            : 'LOCATION PIN';
      const typeColor =
        m.type === 'driver' ? '#10b981' : m.type === 'factory' ? '#f43f5e' : '#3b82f6';
      const navUrl = getExternalOsmDirectionsUrl(
        m.lat,
        m.lng,
        userLocationMarker?.lat,
        userLocationMarker?.lng
      );

      return `
        <div class="recircle-popup-card">
          <div class="recircle-popup-badge" style="color:${typeColor};">
            <span style="width:8px;height:8px;border-radius:50%;background:${typeColor};display:inline-block;"></span>
            ${typeLabel}
          </div>
          <div class="recircle-popup-title">${escapeHtml(m.title || '')}</div>
          <div class="recircle-popup-status">${escapeHtml(m.status || '')}</div>
          ${m.speed ? `<div style="color:${typeColor};font-size:10px;margin-top:6px;font-weight:600;">${Number(m.speed)} km/h</div>` : ''}
          <div class="recircle-popup-footer">
            <span>${m.lat.toFixed(5)}°, ${m.lng.toFixed(5)}°</span>
            <a href="${navUrl}" target="_blank" rel="noopener noreferrer" style="color:${typeColor};font-weight:700;text-decoration:none;margin-left:8px;">Navigate ↗</a>
          </div>
        </div>
      `;
    };

    activeMarkers.forEach((marker) => {
      markerDataMapRef.current.set(marker.id, marker);
      const existing = markerLayerMapRef.current.get(marker.id);

      if (existing) {
        existing.setIcon(createLeafletMarkerIcon(marker.type, marker.heading ?? 0));
        existing.setPopupContent(buildPopupHtml(marker));

        const currentLatLng = existing.getLatLng();
        if (
          marker.type === 'driver' &&
          (Math.abs(currentLatLng.lat - marker.lat) > 0.00001 ||
            Math.abs(currentLatLng.lng - marker.lng) > 0.00001)
        ) {
          const startLat = currentLatLng.lat;
          const startLng = currentLatLng.lng;
          const startTime = performance.now();
          const duration = 900;

          const animate = (now: number) => {
            const t = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            existing.setLatLng([
              lerp(startLat, marker.lat, eased),
              lerp(startLng, marker.lng, eased),
            ]);
            if (t < 1) {
              animFrameRef.current = requestAnimationFrame(animate);
            }
          };
          if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = requestAnimationFrame(animate);
        } else {
          existing.setLatLng([marker.lat, marker.lng]);
        }
      } else {
        const leafletMarker = L.marker([marker.lat, marker.lng], {
          icon: createLeafletMarkerIcon(marker.type, marker.heading ?? 0),
        }).addTo(map);

        leafletMarker.bindPopup(buildPopupHtml(marker), {
          className: 'recircle-popup',
          maxWidth: 290,
        });

        const markerId = marker.id;
        leafletMarker.on('click', () => {
          const latest = markerDataMapRef.current.get(markerId) || marker;
          setSelectedMarker(latest);
          setDisplayCoords({ lat: latest.lat, lng: latest.lng });
          onMarkerClickRef.current?.(latest);
        });

        markerLayerMapRef.current.set(marker.id, leafletMarker);
      }
    });

    // Remove stale markers
    const activeIds = new Set(activeMarkers.map((m) => m.id));
    markerLayerMapRef.current.forEach((leafletMarker, id) => {
      if (!activeIds.has(id)) {
        leafletMarker.remove();
        markerLayerMapRef.current.delete(id);
        markerDataMapRef.current.delete(id);
      }
    });

    // Fit map bounds or center cleanly
    const markerKey = activeMarkers.map((m) => `${m.id}:${m.lat}:${m.lng}`).join('|');
    if (activeMarkers.length > 0 && lastFittedKeyRef.current !== markerKey) {
      lastFittedKeyRef.current = markerKey;
      if (activeMarkers.length === 1) {
        map.flyTo([activeMarkers[0].lat, activeMarkers[0].lng], Math.max(zoom, 13), {
          duration: 0.6,
        });
      } else {
        const bounds = L.latLngBounds(activeMarkers.map((m) => [m.lat, m.lng] as [number, number]));
        map.fitBounds(bounds, {
          padding: [55, 55],
          maxZoom: 15,
        });
      }
    } else if (activeMarkers.length === 0) {
      lastFittedKeyRef.current = '';
      const centerKey = `${center[0]},${center[1]},${zoom}`;
      if (lastCenterKeyRef.current !== centerKey) {
        lastCenterKeyRef.current = centerKey;
        map.flyTo([center[1], center[0]], zoom, { duration: 0.6 });
      }
    }
  }, [activeMarkers, mapReady, center, zoom, userLocationMarker]);

  // 3. Draw OSRM route polyline when showRoute is enabled or routeCoordinates passed
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const clearRouteLayers = () => {
      routeLayersRef.current.forEach((layer) => layer.remove());
      routeLayersRef.current = [];
    };

    const drawPolyline = (coords: [number, number][]) => {
      clearRouteLayers();
      if (coords.length < 2) return;
      const latLngs: L.LatLngExpression[] = coords.map((c) => [c[1], c[0]]);
      const borderLine = L.polyline(latLngs, {
        color: '#065f46',
        weight: 6,
        opacity: 0.5,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      const mainLine = L.polyline(latLngs, {
        color: '#10b981',
        weight: 3.5,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      const dashLine = L.polyline(latLngs, {
        color: '#a7f3d0',
        weight: 1.5,
        opacity: 0.9,
        dashArray: '6 8',
      }).addTo(map);
      routeLayersRef.current = [borderLine, mainLine, dashLine];
    };

    const hasExplicitRoute = Boolean(routeCoordinates && routeCoordinates.length >= 2);
    if (!showRoute && !hasExplicitRoute) {
      clearRouteLayers();
      return;
    }

    if (hasExplicitRoute && routeCoordinates) {
      drawPolyline(routeCoordinates);
      return;
    }

    const markerCoords = activeMarkers.map((m) => [m.lng, m.lat] as [number, number]);
    if (markerCoords.length < 2) {
      clearRouteLayers();
      return;
    }

    const waypoints = markerCoords.map((c) => `${c[0].toFixed(6)},${c[1].toFixed(6)}`).join(';');
    if (waypoints === lastFetchedWaypointsRef.current && cachedRoadCoordsRef.current) {
      drawPolyline(cachedRoadCoordsRef.current);
      return;
    }

    drawPolyline(markerCoords);
    if (waypoints === lastFetchedWaypointsRef.current) return;
    lastFetchedWaypointsRef.current = waypoints;
    cachedRoadCoordsRef.current = null;

    const backendBase =
      (import.meta as unknown as { env?: { VITE_API_BASE_URL?: string } }).env?.VITE_API_BASE_URL ||
      'http://localhost:8000/api/v1';
    const routeApiUrl = `${backendBase}/pickups/route?waypoints=${encodeURIComponent(waypoints)}`;

    fetch(routeApiUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((resData) => {
        const routeData = resData?.data;
        const roadCoords = routeData?.coordinates || (Array.isArray(routeData) ? routeData : null);
        if (Array.isArray(roadCoords) && roadCoords.length >= 2) {
          cachedRoadCoordsRef.current = roadCoords as [number, number][];
          drawPolyline(roadCoords as [number, number][]);
          if (routeData?.distance_km != null) {
            onRouteInfoRef.current?.({
              distance_km: routeData.distance_km,
              duration_min: routeData.duration_min,
              legs: routeData.legs || [],
            });
          }
        } else {
          throw new Error('No route coordinates');
        }
      })
      .catch(() => {
        const legFetches: Promise<[number, number][]>[] = [];
        for (let i = 0; i < markerCoords.length - 1; i++) {
          const s = markerCoords[i];
          const e = markerCoords[i + 1];
          legFetches.push(
            fetch(
              `https://router.project-osrm.org/route/v1/driving/${s[0].toFixed(6)},${s[1].toFixed(6)};${e[0].toFixed(6)},${e[1].toFixed(6)}?overview=full&geometries=geojson`
            )
              .then((r) => r.json())
              .then((d) =>
                d.code === 'Ok' && d.routes?.[0]?.geometry?.coordinates?.length > 0
                  ? (d.routes[0].geometry.coordinates as [number, number][])
                  : [s, e]
              )
              .catch(() => [s, e])
          );
        }
        Promise.all(legFetches).then((legs) => {
          const all: [number, number][] = [];
          legs.forEach((leg, idx) => all.push(...(idx === 0 ? leg : leg.slice(1))));
          if (all.length >= 2) {
            cachedRoadCoordsRef.current = all;
            drawPolyline(all);
          }
        });
      });
  }, [activeMarkers, mapReady, routeCoordinates, showRoute]);

  const handleZoomIn = useCallback(() => {
    mapRef.current?.zoomIn();
  }, []);

  const handleZoomOut = useCallback(() => {
    mapRef.current?.zoomOut();
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const handleRecenter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLat = position.coords.latitude;
          const userLng = position.coords.longitude;
          const userMarker: MapMarker = {
            id: 'current-user-pos',
            type: 'user',
            title: 'Your Current Location',
            status: 'Live GPS Position',
            lat: userLat,
            lng: userLng,
          };
          setUserLocationMarker(userMarker);
          setSelectedMarker(userMarker);
          setDisplayCoords({ lat: userLat, lng: userLng });
          map.flyTo([userLat, userLng], 15, { duration: 0.7 });
        },
        () => {
          if (activeMarkers.length > 0) {
            const bounds = L.latLngBounds(
              activeMarkers.map((m) => [m.lat, m.lng] as [number, number])
            );
            map.fitBounds(bounds, { padding: [55, 55], maxZoom: 14 });
          }
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else if (activeMarkers.length > 0) {
      const bounds = L.latLngBounds(activeMarkers.map((m) => [m.lat, m.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 14 });
    }
    onRecenter?.();
  }, [activeMarkers, onRecenter]);

  const handleSelectSearch = (res: OsmSearchResult) => {
    setSearchQuery(res.display_name);
    setSearchResults([]);
    const marker: MapMarker = {
      id: 'osm-searched-location',
      type: 'user',
      title: res.display_name.split(',')[0] || 'Selected Location',
      status: res.display_name,
      lat: res.lat,
      lng: res.lng,
    };
    setSearchedMarker(marker);
    setSelectedMarker(marker);
    setDisplayCoords({ lat: res.lat, lng: res.lng });
    mapRef.current?.flyTo([res.lat, res.lng], 15, { duration: 0.7 });
    onLocationSelect?.(res.lat, res.lng, res.display_name);
  };

  const navCoords = selectedMarker
    ? { lat: selectedMarker.lat, lng: selectedMarker.lng }
    : displayCoords;
  const externalDirectionsUrl = getExternalOsmDirectionsUrl(
    navCoords.lat,
    navCoords.lng,
    userLocationMarker?.lat,
    userLocationMarker?.lng
  );

  return (
    <div
      ref={wrapperRef}
      className={`relative ${isDark ? 'recircle-osm-dark' : ''} ${className}`}
    >
      <div
        ref={mapContainerRef}
        className="w-full h-full bg-zinc-100 dark:bg-zinc-950 z-0"
      />

      {/* Optional OpenStreetMap Search Bar */}
      {showSearch && (
        <div className="absolute top-3 left-14 right-14 z-[450]">
          <div className="relative">
            <Search01Icon
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                const next = e.target.value;
                setSearchQuery(next);
                if (next.trim().length < 3) {
                  setSearchResults([]);
                }
              }}
              placeholder="Search place or address (OpenStreetMap)..."
              className="w-full h-9 pl-8 pr-8 rounded-lg bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white shadow-md focus:outline-none focus:border-emerald-500"
            />
            {isSearching && (
              <Loading03Icon
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-500 animate-spin"
              />
            )}
          </div>
          {searchQuery.trim().length >= 3 && searchResults.length > 0 && (
            <div className="mt-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xl max-h-48 overflow-y-auto">
              {searchResults.map((res, idx) => (
                <button
                  key={`${res.lat}-${res.lng}-${idx}`}
                  type="button"
                  onClick={() => handleSelectSearch(res)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-emerald-50 dark:hover:bg-zinc-800 border-b last:border-b-0 border-zinc-100 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 cursor-pointer"
                >
                  <div className="font-semibold truncate">{res.display_name}</div>
                  <div className="text-[10px] font-mono text-zinc-400">
                    {res.lat.toFixed(5)}°, {res.lng.toFixed(5)}°
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Map Controls — Top Left */}
      <div className="absolute top-3 left-3 z-[400] flex flex-col gap-1.5">
        <button type="button" onClick={toggleFullscreen} className={BTN_DEFAULT} title="Fullscreen">
          {isFullscreen ? <ArrowShrink01Icon size={16} /> : <ArrowExpand01Icon size={16} />}
        </button>
        <button type="button" onClick={handleRecenter} className={BTN_DEFAULT} title="My GPS Location / Recenter">
          <Navigation01Icon size={16} />
        </button>
      </div>

      {/* Zoom Controls — Top Right */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col shadow-md rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={handleZoomIn}
          className="w-9 h-9 flex items-center justify-center bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-700/80 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 cursor-pointer"
          title="Zoom In"
        >
          <Add01Icon size={14} />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="w-9 h-9 flex items-center justify-center bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-700/80 border-t-0 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 cursor-pointer"
          title="Zoom Out"
        >
          <Remove01Icon size={14} />
        </button>
      </div>

      {/* Live Latitude/Longitude + External Navigation Pill */}
      {showCoordinates && (
        <div className="absolute bottom-2 left-2 z-[400] flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200 dark:border-zinc-700 shadow-sm text-[10px] font-mono text-zinc-700 dark:text-zinc-200">
          <span>
            {displayCoords.lat.toFixed(5)}°, {displayCoords.lng.toFixed(5)}°
          </span>
          <a
            href={externalDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
            title="Open navigation in external OpenStreetMap"
          >
            Navigate ↗
          </a>
        </div>
      )}
    </div>
  );
};
