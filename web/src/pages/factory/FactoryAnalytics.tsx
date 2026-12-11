import React from 'react';
import { useFactoryAnalytics } from '../../hooks/useFactory';
import { AnalyticsHero } from '../../components/factory/analytics/AnalyticsHero';
import { ExecutiveStatsGrid } from '../../components/factory/analytics/ExecutiveStatsGrid';
import { RevenueAnalytics } from '../../components/factory/analytics/RevenueAnalytics';
import { WasteDistributionChart } from '../../components/factory/analytics/WasteDistributionChart';
import { AnalyticsSkeleton } from '../../components/factory/analytics/AnalyticsSkeleton';
import { AnalyticsErrorState } from '../../components/factory/analytics/AnalyticsErrorState';
import { AnalyticsEmptyState } from '../../components/factory/analytics/AnalyticsEmptyState';

export const FactoryAnalytics: React.FC = () => {
  const { data: analytics, isLoading, isError, refetch } = useFactoryAnalytics();

  if (isLoading) {
    return <AnalyticsSkeleton />;
  }

  if (isError) {
    return (
      <AnalyticsErrorState
        title="Unable to load factory BI analytics telemetry"
        message="A network or server error occurred while retrieving factory intelligence."
        onRetry={refetch}
      />
    );
  }

  if (!analytics) {
    return <AnalyticsEmptyState onRetry={refetch} />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Executive Analytics Hero Banner */}
      <AnalyticsHero analytics={analytics} />

      {/* 2. Executive KPI Dashboard Grid */}
      <ExecutiveStatsGrid analytics={analytics} />

      {/* 3. Recharts BI Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RevenueAnalytics analytics={analytics} />
        </div>
        <div className="lg:col-span-5">
          <WasteDistributionChart analytics={analytics} />
        </div>
      </div>
    </div>
  );
};

export default FactoryAnalytics;
