import React from 'react';
import { InfoPageLayout } from '../../components/layout/InfoPageLayout';
import { RewardsWalletPage } from '../RewardsWalletPage';

export const RewardsWallet: React.FC = () => {
  const breadcrumbs = [{ label: 'Rewards Wallet' }];

  return (
    <InfoPageLayout
      title="Digital Green Rewards Wallet & Credit Payouts"
      subtitle="Manage your earned green credit points, claim cash settlements, and view corporate environmental leaderboard standings."
      category="Rewards"
      categoryHref="/rewards-wallet"
      breadcrumbs={breadcrumbs}
      badge="Instant Digital Settlement"
      bgVariant="glow"
    >
      <RewardsWalletPage />
    </InfoPageLayout>
  );
};
