import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useThemeStore } from '../../store/themeStore';
import {
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  createLeafletMarkerIcon,
  getExternalOsmDirectionsUrl,
} from '../../lib/osm';
import {
  ArrowExpand01Icon,
  ArrowShrink01Icon,
  Location04Icon,
  Add01Icon,
  Remove01Icon,
  Compass01Icon,
  Loading03Icon,
  Navigation01Icon,
} from 'hugeicons-react';

interface InteractiveMapProps {
  center: [number, number]; // [lng, lat]
  onLocationSelect: (lat: number, lng: number) => void;
  className?: string;
}

const BTN_BASE =
  'w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-150 cursor-pointer';
const BTN_DEFAULT = `${BTN_BASE} bg-white/95 dark:bg-zinc-800/95 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300`;
const BTN_ACTIVE = `${BTN_BASE} bg-emerald-500 border border-emerald-600 shadow-sm shadow-emerald-500/30 hover:bg-emerald-600 text-white`;

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  center,
  onLocationSelect,
  className = 'h-72 w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-sm relative',
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const onLocationSelectRef = useRef(onLocationSelect);
  const initialCenterRef = useRef(center);
  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  // Initialize Leaflet OpenStreetMap Picker
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [initialCenterRef.current[1], initialCenterRef.current[0]],
      zoom: 15,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([initialCenterRef.current[1], initialCenterRef.current[0]], {
      draggable: true,
      icon: createLeafletMarkerIcon('user'),
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onLocationSelectRef.current(pos.lat, pos.lng);
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      onLocationSelectRef.current(lat, lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    const timer = setTimeout(() => map.invalidateSize(), 200);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => map.invalidateSize())
        : null;
    resizeObserver?.observe(mapContainerRef.current);

    return () => {
      clearTimeout(timer);
      resizeObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Fly camera & sync pin when center prop changes
  useEffect(() => {
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([center[1], center[0]]);
      mapRef.current.flyTo([center[1], center[0]], Math.max(mapRef.current.getZoom(), 15), {
        duration: 0.6,
      });
    }
  }, [center]);

  const toggleFullscreen = useCallback(() => {
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const handleZoomIn = useCallback(() => {
    mapRef.current?.zoomIn();
  }, []);

  const handleZoomOut = useCallback(() => {
    mapRef.current?.zoomOut();
  }, []);

  const handleResetView = useCallback(() => {
    mapRef.current?.flyTo([center[1], center[0]], 15, { duration: 0.5 });
  }, [center]);

  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation || !mapRef.current) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lng = pos.coords.longitude;
        const lat = pos.coords.latitude;
        markerRef.current?.setLatLng([lat, lng]);
        mapRef.current?.flyTo([lat, lng], 16, { duration: 0.7 });
        onLocationSelectRef.current(lat, lng);
        setTimeout(() => setIsLocating(false), 400);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, []);

  return (
    <div ref={wrapperRef} className={`${isDark ? 'recircle-osm-dark' : ''} ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full bg-zinc-100 dark:bg-zinc-950 z-0" />

      {/* Left Toolbar */}
      <div className="absolute top-3 left-3 z-[400] flex flex-col gap-1.5">
        <button type="button" onClick={toggleFullscreen} className={BTN_DEFAULT} title="Fullscreen">
          {isFullscreen ? <ArrowShrink01Icon size={16} /> : <ArrowExpand01Icon size={16} />}
        </button>
        <button
          type="button"
          onClick={handleGeolocate}
          className={isLocating ? BTN_ACTIVE : BTN_DEFAULT}
          title="Locate Me (GPS)"
        >
          {isLocating ? (
            <Loading03Icon size={16} className="animate-spin text-white" />
          ) : (
            <Location04Icon size={16} />
          )}
        </button>
      </div>

      {/* Right Toolbar */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col gap-1.5">
        <button type="button" onClick={handleZoomIn} className={BTN_DEFAULT} title="Zoom In">
          <Add01Icon size={16} />
        </button>
        <button type="button" onClick={handleZoomOut} className={BTN_DEFAULT} title="Zoom Out">
          <Remove01Icon size={16} />
        </button>
        <button type="button" onClick={handleResetView} className={BTN_DEFAULT} title="Center on Pin">
          <Compass01Icon size={16} />
        </button>
      </div>

      {/* Selected Pin Coordinates + External Navigation */}
      <div className="absolute bottom-2 left-2 z-[400] flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-700 shadow-sm text-[11px] font-mono text-zinc-700 dark:text-zinc-200">
        <span>
          {center[1].toFixed(5)}°, {center[0].toFixed(5)}°
        </span>
        <a
          href={getExternalOsmDirectionsUrl(center[1], center[0])}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
        >
          <Navigation01Icon size={11} />
          Open in Maps
        </a>
      </div>
    </div>
  );
};
