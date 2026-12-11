import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { wasteApi, pickupApi, rewardApi } from '../api';

// Dashboard Enterprise Components
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { KPIGrid } from '../components/dashboard/KPIGrid';
import { AnalyticsSection } from '../components/dashboard/AnalyticsSection';
import { LiveMapCard } from '../components/dashboard/LiveMapCard';
import { PickupTable } from '../components/dashboard/PickupTable';
import { RewardsCard } from '../components/dashboard/RewardsCard';
import { SustainabilityCard } from '../components/dashboard/SustainabilityCard';
import { QuickActions } from '../components/dashboard/QuickActions';
import { InsightsCard } from '../components/dashboard/InsightsCard';
import { Achievements } from '../components/dashboard/Achievements';
import { TransactionTable } from '../components/dashboard/TransactionTable';
import { DashboardSkeleton, DashboardError } from '../components/dashboard/DashboardSkeleton';
import { usePageTitle } from '../hooks/usePageTitle';

export const UserDashboard: React.FC = () => {
  usePageTitle('Dashboard');
  const { user } = useAuthStore();

  const { data: wasteData, isLoading: isWasteLoading, isError: isWasteError, refetch: refetchWaste } = useQuery({
    queryKey: ['my-waste-listings'],
    queryFn: () => wasteApi.getMyListings(),
  });

  const { data: pickupsData, isLoading: isPickupsLoading, isError: isPickupsError, refetch: refetchPickups } = useQuery({
    queryKey: ['my-pickup-requests'],
    queryFn: () => pickupApi.getPickups(),
  });

  const { data: walletData } = useQuery({
    queryKey: ['rewards-wallet'],
    queryFn: () => rewardApi.getWallet(),
  });

  const isLoading = isWasteLoading || isPickupsLoading;
  const isError = isWasteError || isPickupsError;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return (
      <DashboardError
        message="Unable to establish connection with ReCircle telemetry servers."
        onRetry={() => {
          refetchWaste();
          refetchPickups();
        }}
      />
    );
  }

  const listings = wasteData?.data || [];
  const pickups = pickupsData?.data || [];
  const wallet = walletData?.data || { points: user?.reward_points || 0, balance: user?.wallet_balance || 0 };

  // Calculate real totals from database (excluding cancelled listings)
  const activeListings = Array.isArray(listings)
    ? listings.filter((l: any) => {
        const s = String(l.status || '').toLowerCase();
        return !s.includes('cancel') && s !== 'deleted' && !l.deleted_at;
      })
    : [];
  const totalWasteKg = activeListings.reduce((acc: number, curr: any) => acc + (parseFloat(String(curr?.quantity_kg || 0)) || 0), 0);
  const completedPickupsCount = Array.isArray(pickups) ? pickups.filter((p: any) => p.status === 'completed').length : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header Banner */}
      <DashboardHeader user={user} />

      {/* 2. Executive KPI Cards Grid */}
      <KPIGrid
        totalWasteKg={totalWasteKg}
        completedPickups={completedPickupsCount}
        rewardPoints={user?.reward_points ?? wallet.points ?? 0}
        walletBalanceINR={Number(user?.wallet_balance ?? wallet.balance ?? 0)}
      />

      {/* 3. Quick Action Shortcuts */}
      <QuickActions />

      {/* 4. Analytics Section (Area, Bar, Donut Charts) */}
      <AnalyticsSection />

      {/* 5. Live Eco-Fleet Map & Active Pickups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiveMapCard pickups={pickups} listings={activeListings} mode="user" />

        <PickupTable pickups={pickups} />
      </div>

      {/* 6. Rewards, Green Wallet & Sustainability Impact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RewardsCard points={user?.reward_points ?? wallet.points ?? 0} />
        <SustainabilityCard />
      </div>

      {/* 7. AI Eco-Insights & Recommendations */}
      <InsightsCard />

      {/* 8. Achievements & Badges */}
      <Achievements />

      {/* 9. Financial & Reward Transaction Ledger */}
      <TransactionTable />
    </div>
  );
};

export default UserDashboard;
