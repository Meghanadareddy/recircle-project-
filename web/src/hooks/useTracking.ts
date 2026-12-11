import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { pickupApi } from '../api';
import { getAccessToken } from '../services/apiClient';
import { CONFIG } from '../config';

export type ConnectionState = 'connected' | 'reconnecting' | 'disconnected';

export interface DriverPosition {
  lat: number;
  lng: number;
  speed?: number;
  heading?: number;
}

export interface TrackingData {
  pickup: any;
  currentPosition?: DriverPosition;
  events: any[];
  eta?: string;
  distanceRemainingKm?: number;
  connectionState: ConnectionState;
  lastUpdated?: string;
  routeData?: { distance: number; duration: number } | null;
}

const MAX_RETRIES = 5;
const BASE_DELAY_MS = 2000;

export const useTracking = (pickupId: number | string, customToken?: string) => {
  const queryClient = useQueryClient();
  const numericId = Number(pickupId);

  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [liveLocation, setLiveLocation] = useState<DriverPosition | null>(null);
  const [liveEvents, setLiveEvents] = useState<any[]>([]);
  const [liveEta, setLiveEta] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<any>(null);
  const retryCountRef = useRef<number>(0);

  // 1. Initial REST API Snapshot (enriched tracking endpoint with 3s polling)
  const { data: initialData, isLoading, isError, refetch } = useQuery({
    queryKey: ['pickupTracking', numericId],
    queryFn: async () => {
      const res = await pickupApi.getTrackingData(numericId, customToken);
      const dataObj = (res as any)?.data || res;
      return (dataObj as any)?.data || dataObj;
    },
    enabled: !!numericId && !isNaN(numericId),
    refetchInterval: 3000,
  });

  // Parse initial driver position from enriched tracking response
  useEffect(() => {
    if (initialData && !liveLocation) {
      const driverData = initialData.driver || initialData;
      const lat = driverData.latitude || initialData.latitude;
      const lng = driverData.longitude || initialData.longitude;
      if (lat && lng) {
        setLiveLocation({
          lat: Number(lat),
          lng: Number(lng),
          speed: driverData.speed ?? undefined,
          heading: driverData.heading ?? undefined,
        });
      }
      if (driverData.updated_at) {
        setLastUpdated(driverData.updated_at);
      }
    }
  }, [initialData]);

  // 2. Real-Time WebSocket Connection with Exponential Backoff
  const connectWebSocket = useCallback(() => {
    if (!numericId || isNaN(numericId)) return;

    const token = customToken || getAccessToken();
    if (!token) {
      setConnectionState('disconnected');
      return;
    }

    if (retryCountRef.current >= MAX_RETRIES) {
      setConnectionState('disconnected');
      return;
    }

    setConnectionState('reconnecting');

    const wsBase = CONFIG.WS_BASE_URL.replace(/\/+$/, '');
    const wsUrl = `${wsBase}/ws/tracking/${numericId}?token=${encodeURIComponent(token)}`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionState('connected');
        retryCountRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          // Handle both LOCATION_UPDATE type and location_update event
          if (message.type === 'LOCATION_UPDATE' || message.event === 'location_update') {
            // Parse driver object from WebSocket (spec format)
            const driver = message.driver || message;
            const lat = driver.latitude || message.latitude;
            const lng = driver.longitude || message.longitude;

            if (lat && lng) {
              setLiveLocation({
                lat: Number(lat),
                lng: Number(lng),
                speed: driver.speed ?? message.speed ?? undefined,
                heading: driver.heading ?? message.heading ?? undefined,
              });
            }

            if (message.eta) setLiveEta(message.eta);
            setLastUpdated(message.updated_at || driver.updated_at || new Date().toISOString());
          } else if (message.type === 'STATUS_UPDATE' || message.event === 'status_update') {
            if (message.status) setLiveStatus(message.status);
            setLiveEvents((prev) => [message, ...prev]);
            queryClient.invalidateQueries({ queryKey: ['pickupTracking', numericId] });
            queryClient.invalidateQueries({ queryKey: ['pickups'] });
          }
        } catch {
          // Ignore non-JSON messages
        }
      };

      ws.onerror = () => {
        setConnectionState('reconnecting');
      };

      ws.onclose = () => {
        setConnectionState('disconnected');
        retryCountRef.current += 1;
        if (retryCountRef.current < MAX_RETRIES) {
          // Exponential backoff: 2s, 4s, 8s, 16s, 32s
          const delay = BASE_DELAY_MS * Math.pow(2, retryCountRef.current - 1);
          reconnectTimerRef.current = setTimeout(() => {
            connectWebSocket();
          }, delay);
        }
      };
    } catch {
      setConnectionState('disconnected');
    }
  }, [numericId, queryClient]);

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
  }, [connectWebSocket]);

  // Combine initial REST snapshot with WebSocket live updates
  const rawPickup = (initialData as any)?.data || initialData;
  const pickup = rawPickup ? { ...rawPickup, status: liveStatus || rawPickup.status } : rawPickup;
  const driverObj = pickup?.driver || {};

  const dbLat = driverObj.latitude ?? pickup?.truck_lat ?? pickup?.latitude;
  const dbLng = driverObj.longitude ?? pickup?.truck_lng ?? pickup?.longitude;

  const currentPosition = liveLocation || (dbLat != null && dbLng != null && !isNaN(Number(dbLat)) && Number(dbLat) !== 0 && !isNaN(Number(dbLng)) && Number(dbLng) !== 0
    ? {
        lat: Number(dbLat),
        lng: Number(dbLng),
        speed: driverObj.speed != null ? Number(driverObj.speed) : undefined,
        heading: driverObj.heading != null ? Number(driverObj.heading) : undefined,
      }
    : undefined
  );
  const events = liveEvents.length > 0 ? liveEvents : pickup?.timeline || [];
  const eta = liveEta || pickup?.eta || null;

  // Broadcast current device GPS over the tracking websocket
  const broadcastLocation = useCallback((onSuccess?: (lat: number, lng: number) => void, onError?: (msg: string) => void) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      if (onError) onError('WebSocket connection not active. Reconnecting...');
      return;
    }

    if (!('geolocation' in navigator)) {
      if (onError) onError('Geolocation API not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const speed = pos.coords.speed != null ? pos.coords.speed * 3.6 : 30; // convert m/s to km/h or fallback
        const heading = pos.coords.heading || 0;

        const payload = {
          latitude: lat,
          longitude: lng,
          speed: Math.round(speed),
          heading: Math.round(heading),
        };

        wsRef.current?.send(JSON.stringify(payload));
        setLiveLocation({ lat, lng, speed, heading });
        if (onSuccess) onSuccess(lat, lng);
      },
      (err) => {
        let msg = 'Failed to acquire location.';
        if (err.code === err.PERMISSION_DENIED) {
          msg = 'Location permission denied. Please allow location access in your browser settings.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          msg = 'Location position unavailable. Ensure GPS is enabled.';
        } else if (err.code === err.TIMEOUT) {
          msg = 'Location request timed out. Please try again.';
        }
        console.warn('Broadcast location failed:', msg, err);
        if (onError) onError(msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  return {
    pickup,
    currentPosition,
    events,
    eta,
    connectionState,
    lastUpdated,
    isLoading,
    isError,
    refetch,
    broadcastLocation,
  };
};
