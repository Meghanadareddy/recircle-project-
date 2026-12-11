import React from 'react';
import { useUserProfile } from '../../hooks/useAuth';
import { useWallet } from '../../hooks/useRewards';
import { useMyWasteListings } from '../../hooks/useWaste';
import { usePickups } from '../../hooks/usePickup';
import { ProfileHero } from '../../components/profile/ProfileHero';
import { ProfileStatsGrid } from '../../components/profile/ProfileStatsGrid';
import { PersonalInformationCard } from '../../components/profile/PersonalInformationCard';
import { AccountInformationCard } from '../../components/profile/AccountInformationCard';
import { EnvironmentalImpactCard } from '../../components/profile/EnvironmentalImpactCard';
import { AchievementGrid } from '../../components/profile/AchievementGrid';
import { SecurityCard } from '../../components/profile/SecurityCard';
import { ConnectedDevicesCard } from '../../components/profile/ConnectedDevicesCard';
import { ProfileSkeleton } from '../../components/profile/ProfileSkeleton';
import { ProfileErrorState } from '../../components/profile/ProfileErrorState';

export const Profile: React.FC = () => {
  const { data: user, isLoading, isError, refetch } = useUserProfile();
  const { data: wallet } = useWallet();
  const { data: listings = [] } = useMyWasteListings();
  const { data: pickups = [] } = usePickups();

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (isError) {
    return (
      <ProfileErrorState
        title="Unable to load profile data"
        message="An error occurred while connecting to the user profile service."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Hero Profile Banner */}
      <ProfileHero user={user} wallet={wallet} />

      {/* 2. Executive KPI Dashboard */}
      <ProfileStatsGrid user={user} wallet={wallet} listings={listings} pickups={pickups} />

      {/* 3. Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          <PersonalInformationCard user={user} />
          <AccountInformationCard user={user} />
          <EnvironmentalImpactCard listings={listings} />
        </div>

        {/* Right Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          <AchievementGrid listings={listings} pickups={pickups} wallet={wallet} user={user} />
          <SecurityCard />
          <ConnectedDevicesCard />
        </div>
      </div>
    </div>
  );
};

export default Profile;
