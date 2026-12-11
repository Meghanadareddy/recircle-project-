import React from 'react';
import { useAdminDashboard } from '../../hooks/useAdmin';
import { AdminHero } from '../../components/admin/AdminHero';
import { ExecutiveStatsGrid } from '../../components/admin/ExecutiveStatsGrid';
import { RevenueDashboard } from '../../components/admin/RevenueDashboard';
import { PlatformHealth } from '../../components/admin/PlatformHealth';
import { LiveMapCard } from '../../components/dashboard/LiveMapCard';
import { AdminDashboardSkeleton } from '../../components/admin/AdminDashboardSkeleton';
import { AdminDashboardErrorState } from '../../components/admin/AdminDashboardErrorState';
import { AdminDashboardEmptyState } from '../../components/admin/AdminDashboardEmptyState';
import { usePageTitle } from '../../hooks/usePageTitle';

export const AdminDashboard: React.FC = () => {
  usePageTitle('Admin Dashboard');
  const { data, isLoading, isError, refetch } = useAdminDashboard();

  if (isLoading) {
    return <AdminDashboardSkeleton />;
  }

  if (isError) {
    return (
      <AdminDashboardErrorState
        title="Unable to connect to Super Admin telemetry stream"
        message="A network or server error occurred while retrieving platform executive metrics."
        onRetry={refetch}
      />
    );
  }

  if (!data) {
    return <AdminDashboardEmptyState onRetry={refetch} />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Super Admin Executive Hero */}
      <AdminHero data={data} />

      {/* 2. Platform KPI Dashboard Grid */}
      <ExecutiveStatsGrid data={data} />

      {/* 3. Recharts BI Visualizations & System Health Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RevenueDashboard data={data} />
        </div>
        <div className="lg:col-span-5">
          <PlatformHealth />
        </div>
      </div>

      {/* 4. Live Eco-Fleet & Factory Map */}
      <LiveMapCard mode="factory" />
    </div>
  );
};

export default AdminDashboard;
