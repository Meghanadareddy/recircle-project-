import React from 'react';
import { useFactoryAnalytics } from '../../hooks/useFactory';
import { usePickups } from '../../hooks/usePickup';
import { FactoryHero } from '../../components/factory/FactoryHero';
import { FactoryHealthCard } from '../../components/factory/FactoryHealthCard';
import { FactoryStatsGrid } from '../../components/factory/FactoryStatsGrid';
import { RevenueAnalytics } from '../../components/factory/RevenueAnalytics';
import { WasteProcessingAnalytics } from '../../components/factory/WasteProcessingAnalytics';
import { ProcessingPipeline } from '../../components/factory/ProcessingPipeline';
import { ActivePickupBoard } from '../../components/factory/ActivePickupBoard';
import { LiveMapCard } from '../../components/dashboard/LiveMapCard';
import { QuickActions } from '../../components/factory/QuickActions';
import { FactoryDashboardSkeleton } from '../../components/factory/FactoryDashboardSkeleton';
import { FactoryDashboardErrorState } from '../../components/factory/FactoryDashboardErrorState';

export const FactoryDashboard: React.FC = () => {
  const { data: analytics, isLoading, isError, refetch } = useFactoryAnalytics();
  const { data: pickupsData } = usePickups();

  const pickups = (pickupsData as any)?.items || (pickupsData as any) || [];

  if (isLoading) {
    return <FactoryDashboardSkeleton />;
  }

  if (isError) {
    return (
      <FactoryDashboardErrorState
        title="Unable to connect to plant telemetry"
        message="A network or server error occurred while retrieving factory operations metrics."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Factory Hero Banner */}
      <FactoryHero analytics={analytics} />

      {/* 2. Facility Health Telemetry */}
      <FactoryHealthCard />

      {/* 3. Executive KPI Dashboard */}
      <FactoryStatsGrid analytics={analytics} />

      {/* 4. Industrial Processing Pipeline */}
      <ProcessingPipeline />

      {/* 5. Recharts Financial & Waste Processing Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueAnalytics analytics={analytics} />
        <WasteProcessingAnalytics analytics={analytics} />
      </div>

      {/* 6. Live Eco-Fleet Map & Active Pickup Command Board */}
      <LiveMapCard pickups={pickups} mode="factory" />
      <ActivePickupBoard pickups={pickups} />

      {/* 7. Quick Operations Launcher */}
      <QuickActions />
    </div>
  );
};

export default FactoryDashboard;
