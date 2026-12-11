import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useTracking } from '../../hooks/useTracking';
import { TrackingHero } from '../../components/tracking/TrackingHero';
import { LiveTrackingMap } from '../../components/tracking/LiveTrackingMap';
import { DriverDashboard } from '../../components/tracking/DriverDashboard';
import { LiveActivityFeed } from '../../components/tracking/LiveActivityFeed';
import { RouteStatistics } from '../../components/tracking/RouteStatistics';
import { WasteSummaryCard } from '../../components/tracking/WasteSummaryCard';
import { FactorySummaryCard } from '../../components/tracking/FactorySummaryCard';
import { EnvironmentalImpactCard } from '../../components/tracking/EnvironmentalImpactCard';
import { OfflineBanner } from '../../components/tracking/OfflineBanner';
import { TrackingSkeleton } from '../../components/tracking/TrackingSkeleton';
import { TrackingEmptyState } from '../../components/tracking/TrackingEmptyState';
import { usePickups } from '../../hooks/usePickup';
import { useAuthStore } from '../../store/authStore';
import { PickupCompletionSummary } from './PickupCompletionSummary';

export const LiveTracking: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { data: userPickups = [], isLoading: isPickupsLoading } = usePickups();

  const activeInTransit = userPickups.find((p: any) =>
    ['in_transit', 'scheduled'].includes(p.status?.toLowerCase())
  ) || userPickups[0];

  const targetId = id ? Number(id) : activeInTransit?.id;
  const numericId = targetId || 0;

  const {
    pickup: fetchedPickup,
    currentPosition,
    events,
    eta,
    connectionState,
    lastUpdated,
    isLoading: isTrackingLoading,
    refetch,
    broadcastLocation,
  } = useTracking(numericId);

  const pickup = fetchedPickup;
  const [routeEta, setRouteEta] = React.useState<string>('');
  const displayEta = routeEta || eta || '--';

  if (isPickupsLoading || (numericId > 0 && isTrackingLoading)) {
    return <TrackingSkeleton />;
  }

  if (!pickup) {
    return <TrackingEmptyState />;
  }

  // Route Guards & Status Redirection Logic
  const currentPickupFromList = userPickups.find((p: any) => Number(p.id) === numericId);
  const rawStatus = (pickup?.status || currentPickupFromList?.status || '').toLowerCase();
  const isCollectedOrLater = ['collected', 'waste_collected', 'processing', 'recycled', 'completed'].includes(rawStatus);

  if (isCollectedOrLater) {
    if (user?.role === 'factory') {
      return <Navigate to={`/factory/pickups/${pickup?.id || numericId}/processing`} replace />;
    }
    return <PickupCompletionSummary />;
  }

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-16 font-sans">
      {/* 1. Compact Hero Header */}
      <TrackingHero
        pickup={pickup}
        eta={displayEta}
        connectionState={connectionState}
      />

      {/* 2. Connection Alert Banner if disconnected */}
      {connectionState !== 'connected' && (
        <OfflineBanner onReconnect={refetch} />
      )}

      {/* 3. Full-Bleed Live Tracking Map with Floating Panels */}
      <LiveTrackingMap
        pickup={pickup}
        currentPosition={currentPosition}
        connectionState={connectionState}
        events={events}
        lastUpdated={lastUpdated}
        onRouteInfo={(info) => {
          if (info.duration_min != null) {
            const formatted = info.duration_min >= 60 
              ? `${Math.floor(info.duration_min / 60)}h ${Math.round(info.duration_min % 60)}m` 
              : `${Math.round(info.duration_min)} min`;
            setRouteEta(formatted);
          }
        }}
      />

      {/* 4. Below-Map Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left column — Activity & Route Stats */}
        <div className="lg:col-span-8 space-y-4">
          <LiveActivityFeed events={events} />
          <RouteStatistics />
          <WasteSummaryCard pickup={pickup} />
        </div>

        {/* Right column — Driver & Factory */}
        <div className="lg:col-span-4 space-y-4">
          <DriverDashboard 
            driver={pickup.driver || { name: pickup.driver_name, phone: pickup.driver_phone, vehicle: pickup.vehicle_number }} 
            currentPosition={currentPosition}
            onBroadcast={broadcastLocation}
            pickupId={pickup.id}
          />
          <FactorySummaryCard factory={pickup.factory} />
          <EnvironmentalImpactCard />
        </div>
      </div>
    </div>
  );
};

export default LiveTracking;
