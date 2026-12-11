import React from 'react';
import { useWallet, useRewardTransactions } from '../../hooks/useRewards';
import { useMyWasteListings } from '../../hooks/useWaste';
import { useAuthStore } from '../../store/authStore';
import { WalletHero } from '../../components/wallet/WalletHero';
import { PremiumWalletCard } from '../../components/wallet/PremiumWalletCard';
import { WalletKpiGrid } from '../../components/wallet/WalletKpiGrid';
import { BalanceTrendChart } from '../../components/wallet/BalanceTrendChart';
import { RewardBreakdownChart } from '../../components/wallet/RewardBreakdownChart';
import { RedemptionCenter } from '../../components/wallet/RedemptionCenter';
import { WalletInsights } from '../../components/wallet/WalletInsights';
import { FinancialHealthCard } from '../../components/wallet/FinancialHealthCard';
import { RecentWalletTransactions } from '../../components/wallet/RecentWalletTransactions';
import { WalletSecurityCard } from '../../components/wallet/WalletSecurityCard';
import { WalletSkeleton } from '../../components/wallet/WalletSkeleton';
import { WalletErrorState } from '../../components/wallet/WalletErrorState';

export const Wallet: React.FC = () => {
  const { user } = useAuthStore();
  const { data: wallet, isLoading, isError, refetch } = useWallet();
  const { data: transactions } = useRewardTransactions();
  const { data: listings = [] } = useMyWasteListings();

  if (isLoading) {
    return <WalletSkeleton />;
  }

  if (isError) {
    return (
      <WalletErrorState
        title="Unable to load green wallet"
        message="An error occurred while connecting to the wallet service."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Wallet Hero Profile Banner */}
      <WalletHero wallet={wallet} />

      {/* 2. Smart AI Wallet Insights */}
      <WalletInsights wallet={wallet} />

      {/* 3. Main Split Wallet Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Wallet Debit & KPIs (5 cols on Desktop) */}
        <div className="lg:col-span-5 space-y-6">
          <PremiumWalletCard wallet={wallet} user={user} />
          <WalletKpiGrid wallet={wallet} />
          <BalanceTrendChart wallet={wallet} listings={listings} />
        </div>

        {/* Right Redemption & Activity Panel (7 cols on Desktop) */}
        <div className="lg:col-span-7 space-y-6">
          <RedemptionCenter />
          <RewardBreakdownChart wallet={wallet} />
          <RecentWalletTransactions transactions={transactions} />
          <FinancialHealthCard wallet={wallet} />
          <WalletSecurityCard />
        </div>
      </div>
    </div>
  );
};

export default Wallet;
