import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CleanIcon,
  TruckIcon,
  GiftIcon,
  Wallet02Icon,
  ArrowRight01Icon,
} from 'hugeicons-react';
import { KPICard } from './KPICard';
import { Button } from '../ui/button';

interface KPIGridProps {
  totalWasteKg?: number;
  completedPickups?: number;
  rewardPoints?: number;
  walletBalanceINR?: number;
}

export const KPIGrid: React.FC<KPIGridProps> = ({
  totalWasteKg = 0,
  completedPickups = 0,
  rewardPoints = 0,
  walletBalanceINR = 0,
}) => {
  const navigate = useNavigate();

  const numWasteKg = Number(totalWasteKg) || 0;
  const formattedWasteKg = numWasteKg.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Waste Submitted */}
      <KPICard
        title="Waste Submitted"
        value={`${formattedWasteKg} KG`}
        subtitle={numWasteKg > 0 ? 'Verified recycled weight' : 'No waste submitted yet'}
        change={numWasteKg > 0 ? 'Verified' : '0 KG'}
        isPositive={true}
        icon={<CleanIcon size={20} />}
        accentGradient="from-emerald-500/20 to-emerald-500/5"
      />

      {/* Card 2: Completed Pickups */}
      <KPICard
        title="Completed Pickups"
        value={completedPickups}
        subtitle={completedPickups > 0 ? 'Full dispatch completed' : 'No completed pickups yet'}
        change={completedPickups > 0 ? `${completedPickups} total` : '0 pickups'}
        isPositive={true}
        icon={<TruckIcon size={20} />}
        accentGradient="from-teal-500/20 to-teal-500/5"
      />

      {/* Card 3: Reward Points */}
      <KPICard
        title="Reward Points"
        value={rewardPoints.toLocaleString()}
        subtitle={rewardPoints > 0 ? 'Green reward balance' : 'Earn points on your next pickup'}
        change={rewardPoints > 0 ? `${rewardPoints} pts` : '0 pts'}
        isPositive={true}
        icon={<GiftIcon size={20} />}
        accentGradient="from-amber-500/20 to-amber-500/5"
      />

      {/* Card 4: Green Wallet Balance */}
      <div className="relative p-5 rounded-md bg-gradient-to-br from-zinc-900 to-zinc-950 text-white border border-zinc-800 shadow-xs flex flex-col justify-between space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-400">Green Wallet</span>
          <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Wallet02Icon size={20} />
          </div>
        </div>

        <div>
          <div className="text-2xl font-extrabold font-mono tracking-tight text-emerald-400">
            ₹{walletBalanceINR.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5">Available for instant bank payout</p>
        </div>

        <Button
          size="xs"
          onClick={() => navigate('/rewards-wallet')}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold h-8 flex items-center justify-center space-x-1 transition-all cursor-pointer"
        >
          <span>Redeem Rewards</span>
          <ArrowRight01Icon size={14} />
        </Button>
      </div>
    </div>
  );
};
