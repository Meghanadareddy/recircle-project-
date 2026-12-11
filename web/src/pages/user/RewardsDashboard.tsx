import React from 'react';
import {
  useRewardsDashboard,
  useWallet,
  useRewardAnalytics,
  useRewardTransactions,
} from '../../hooks/useRewards';
import { RewardsHero } from '../../components/rewards/RewardsHero';
import { ExecutiveKpiGrid } from '../../components/rewards/ExecutiveKpiGrid';
import { WalletOverviewCard } from '../../components/rewards/WalletOverviewCard';
import { TierProgressCard } from '../../components/rewards/TierProgressCard';
import { SustainabilityDashboard } from '../../components/rewards/SustainabilityDashboard';
import { MonthlyTrendChart } from '../../components/rewards/MonthlyTrendChart';
import { RewardCategoryChart } from '../../components/rewards/RewardCategoryChart';
import { WalletGrowthChart } from '../../components/rewards/WalletGrowthChart';
import { AchievementGallery } from '../../components/rewards/AchievementGallery';
import { RecentRewardActivity } from '../../components/rewards/RecentRewardActivity';
import { LeaderboardPreview } from '../../components/rewards/LeaderboardPreview';
import { SmartRecommendations } from '../../components/rewards/SmartRecommendations';
import { useAuthStore } from '../../store/authStore';
import { useMyWasteListings } from '../../hooks/useWaste';
import { QuickActions } from '../../components/rewards/QuickActions';
import { RewardsSkeleton } from '../../components/rewards/RewardsSkeleton';
import { RewardsErrorState } from '../../components/rewards/RewardsErrorState';
import { usePickups } from '../../hooks/usePickup';

export const RewardsDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { data: dashboardData, isLoading, isError, refetch } = useRewardsDashboard();
  const { data: walletData } = useWallet();
  const { data: analyticsData } = useRewardAnalytics();
  const { data: transactions } = useRewardTransactions();
  const { data: listings = [] } = useMyWasteListings();
  const { data: pickups = [] } = usePickups();

  if (isLoading) {
    return <RewardsSkeleton />;
  }

  if (isError) {
    return (
      <RewardsErrorState
        title="Unable to load rewards dashboard"
        message="An error occurred while connecting to the rewards intelligence server."
        onRetry={refetch}
      />
    );
  }

  const wallet = dashboardData?.wallet || walletData || {};
  const analytics = dashboardData?.analytics || analyticsData || {};

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Dashboard Hero Banner */}
      <RewardsHero wallet={wallet} user={user} analytics={analytics} />

      {/* 2. Executive KPI Cards */}
      <ExecutiveKpiGrid wallet={wallet} user={user} analytics={analytics} />

      {/* 3. AI Smart Recommendation Banner */}
      <SmartRecommendations />

      {/* 4. Main Rewards & Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Analytics Workspace (8 cols on Desktop) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <WalletOverviewCard
              wallet={wallet}
              user={user}
              transactions={transactions || dashboardData?.recent_activities || []}
            />
            <TierProgressCard wallet={wallet} user={user} />
          </div>

          <SustainabilityDashboard analytics={analytics} listings={listings} />
          <MonthlyTrendChart analytics={analytics} listings={listings} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <RewardCategoryChart analytics={analytics} listings={listings} />
            <WalletGrowthChart analytics={analytics} listings={listings} pickups={pickups} wallet={wallet} user={user} />
          </div>

          <AchievementGallery achievements={dashboardData?.achievements} listings={listings} pickups={pickups} wallet={wallet} user={user} />
        </div>

        {/* Right Activity & Leaderboard Panel (4 cols on Desktop) */}
        <div className="lg:col-span-4 space-y-6">
          <QuickActions
            wallet={wallet}
            user={user}
            analytics={analytics}
            listings={listings}
            pickups={pickups}
          />
          <RecentRewardActivity transactions={transactions || dashboardData?.recent_activities} />
          <LeaderboardPreview user={user} wallet={wallet} />
        </div>
      </div>
    </div>
  );
};

export default RewardsDashboard;
