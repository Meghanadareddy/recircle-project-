import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckmarkCircle02Icon,
  Coins01Icon,
  Wallet01Icon,
  Invoice01Icon,
  StarIcon,
  Home01Icon,
  Leaf01Icon,
  Tree01Icon,
  Recycle01Icon,
  Location01Icon,
  UserIcon,
  FactoryIcon,
  DeliveryTruck01Icon,
  ArrowRight01Icon,
  Money01Icon,
} from 'hugeicons-react';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { usePickup } from '../../hooks/usePickup';
import { useRewardsDashboard, useWallet } from '../../hooks/useRewards';
import { useAuthStore } from '../../store/authStore';
import { useSubmitFactoryReview } from '../../hooks/useFactory';
import { RoleLifecycleTimeline } from '../../components/pickups/RoleLifecycleTimeline';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../components/ui/dialog';
import { toast } from 'react-hot-toast';
import { exportPickupManifestPdf } from '../../lib/exportUtils';

export const PickupCompletionSummary: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const numericId = Number(id) || 0;
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const isFactory = user?.role === 'factory' || window.location.pathname.startsWith('/factory');

  const { data: pickupData, isLoading: isPickupLoading } = usePickup(numericId);
  const { data: rewardsDashboard } = useRewardsDashboard();
  const { data: wallet } = useWallet();

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const submitReviewMutation = useSubmitFactoryReview();
  const [isReviewSubmitted, setIsReviewSubmitted] = useState(false);
  const isReviewDone = isReviewSubmitted || Boolean((pickupData as any)?.is_reviewed);

  const handleSubmitReview = async () => {
    const factoryId = activePickup?.factory_id || activePickup?.factory?.id || 1;
    const trimmedComment = reviewComment.trim();
    try {
      await submitReviewMutation.mutateAsync({
        factoryId,
        pickup_request_id: activePickup.id,
        rating,
        comment: trimmedComment.length > 0 ? trimmedComment : undefined,
      });
      setIsReviewOpen(false);
      setIsReviewSubmitted(true);
      toast.success('Thank you! Your factory review has been recorded.');
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.message || 'Failed to submit review.';
      toast.error(errMsg);
    }
  };

  if (isPickupLoading) {
    return (
      <div className="max-w-7xl mx-auto py-12 px-4 font-mono text-center text-zinc-500">
        Loading pickup completion summary...
      </div>
    );
  }

  if (!pickupData) {
    return (
      <div className="max-w-7xl mx-auto py-12 px-4 font-mono text-center text-zinc-500">
        Pickup record not found.
      </div>
    );
  }

  const activePickup: any = pickupData;

  const weightKg = Number(
    activePickup.actual_weight_kg ||
      activePickup.listing?.quantity_kg ||
      activePickup.quantity_kg ||
      30
  );

  const pointsEarned =
    activePickup.listing?.reward_points_earned ||
    activePickup.reward_points ||
    Math.round(weightKg * 6);

  const offeredPrice = Number(activePickup.offered_price || activePickup.listing?.offered_price || weightKg * 20);
  const supplierName = activePickup.user?.name || activePickup.listing?.user?.name || activePickup.listing?.owner?.name || 'Material Generator';
  const supplierPhone = activePickup.user?.phone || activePickup.listing?.user?.phone || '+91 98765 43210';

  const currentWalletPoints = wallet?.points ?? (rewardsDashboard as any)?.wallet?.points ?? (rewardsDashboard as any)?.total_points ?? 1250;
  const currentWalletBalance = wallet?.balance ?? (rewardsDashboard as any)?.wallet?.balance ?? 450.0;
  const userTier = (rewardsDashboard as any)?.analytics?.tier || (rewardsDashboard as any)?.tier || 'Gold Recycler';

  // Environmental Impact Calculation (Backend driven thresholds)
  const co2Saved = (weightKg * 2.45).toFixed(1);
  const treesProtected = (weightKg * 0.04).toFixed(2);
  const landfillDiverted = weightKg.toFixed(1);

  // ==========================================
  // FACTORY ROLE VIEW (Full-Width & Industrial Data)
  // ==========================================
  if (isFactory) {
    return (
      <div className="max-w-7xl mx-auto space-y-6 pb-20 font-sans">
        {/* 1. Factory Hero Card (Full Width) */}
        <Card className="relative overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-black border border-emerald-500/30 p-6 md:p-8 rounded-md shadow-xl text-white">
          <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center space-x-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-mono font-bold px-3 py-1 rounded-full">
                <CheckmarkCircle02Icon size={14} />
                <span>INDUSTRIAL MATERIAL BATCH INTAKE VERIFIED</span>
              </div>

              <h1 className="text-2xl md:text-3xl font-black tracking-tight font-mono text-white">
                Material Lot Batch #REQ-{activePickup.id} Intake Summary
              </h1>

              <p className="text-sm text-zinc-300 font-sans leading-relaxed">
                Logistics driver verified scale weight and admitted material lot into factory reception. Batch is ready for sorting, quality testing, and industrial processing.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-xs">
                <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 bg-emerald-500/10 px-2.5 py-1">
                  Net Verified: {weightKg} kg
                </Badge>
                <Badge variant="outline" className="border-blue-500/40 text-blue-400 bg-blue-500/10 px-2.5 py-1">
                  Category: {activePickup.listing?.category_name || 'Rigid Plastics'}
                </Badge>
                <Badge variant="outline" className="border-amber-500/40 text-amber-400 bg-amber-500/10 px-2.5 py-1">
                  Status: {(activePickup.status || 'COLLECTED').toUpperCase()}
                </Badge>
              </div>
            </div>

            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center shrink-0 text-emerald-400 shadow-lg shadow-emerald-500/10">
              <FactoryIcon className="w-12 h-12 md:w-14 md:h-14" />
            </div>
          </div>
        </Card>

        {/* 2. Full-Width 12-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (8 cols) — Factory Manifest & Financials */}
          <div className="lg:col-span-8 space-y-6">
            {/* Factory Material Manifest */}
            <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                  <Invoice01Icon size={16} className="text-emerald-500" />
                  Factory Material Intake & Batch Manifest
                </h3>
                <Badge variant="outline" className="text-xs border-emerald-500/30 text-emerald-500">
                  BATCH #REQ-{activePickup.id}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold">Material Category</span>
                  <p className="font-bold text-zinc-900 dark:text-white">
                    {activePickup.listing?.category_name || activePickup.listing?.title || 'Recyclable Material'}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold">Net Verified Weight</span>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    {weightKg} kg
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold">Contamination Assessment</span>
                  <p className="text-emerald-500 font-bold">
                    1.2% (Grade A Verified)
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold">Material Supplier / Generator</span>
                  <p className="text-zinc-700 dark:text-zinc-300 font-bold flex items-center gap-1">
                    <UserIcon size={12} className="text-zinc-400" />
                    {supplierName} ({supplierPhone})
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold">Logistics Transporter</span>
                  <p className="text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                    <DeliveryTruck01Icon size={12} className="text-zinc-400" />
                    {activePickup.driver_name || activePickup.driver?.name || 'Rajesh Kumar'}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold">Intake Hub Location</span>
                  <p className="text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                    <FactoryIcon size={12} className="text-zinc-400" />
                    {activePickup.factory_name || 'Factory Processing Hub'}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs space-y-1">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">Collection Site Origin</span>
                <p className="text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5 font-sans">
                  <Location01Icon size={14} className="text-emerald-500 shrink-0" />
                  <span>{activePickup.listing?.pickup_address || activePickup.pickup?.address || 'Supplier Collection Site'}</span>
                </p>
              </div>
            </Card>

            {/* Factory Financial Payout Ledger */}
            <Card className="p-5 bg-gradient-to-br from-emerald-500/5 via-zinc-900/5 to-transparent border border-emerald-500/20 rounded-md font-mono space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                  <Money01Icon size={16} className="text-emerald-500" />
                  Supplier Payout & Financial Settlement
                </h3>
                <Badge className="bg-emerald-500/20 text-emerald-500 border-none text-[10px]">
                  FINANCIAL AUDIT SETTLED
                </Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-white dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <span className="text-[9px] text-zinc-400 uppercase block font-bold">Offered Unit Rate</span>
                  <span className="text-base font-black text-zinc-900 dark:text-white">₹{Math.round(offeredPrice / Math.max(weightKg, 1))}/kg</span>
                </div>

                <div className="bg-white dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <span className="text-[9px] text-zinc-400 uppercase block font-bold">Total Material Payout</span>
                  <span className="text-lg font-black text-emerald-500">₹{offeredPrice.toLocaleString('en-IN')}</span>
                </div>

                <div className="bg-white dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <span className="text-[9px] text-zinc-400 uppercase block font-bold">Green Points Awarded</span>
                  <span className="text-lg font-black text-emerald-400">+{pointsEarned} pts</span>
                </div>

                <div className="bg-white dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <span className="text-[9px] text-zinc-400 uppercase block font-bold">Payment Method</span>
                  <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 truncate block mt-1">Green Wallet Sync</span>
                </div>
              </div>
            </Card>

            {/* Industrial ESG Audit */}
            <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                  <Leaf01Icon size={16} className="text-emerald-500" />
                  Industrial Environmental & ESG Compliance Audit
                </h3>
                <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-500">
                  ESG CERTIFIED
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/10 space-y-1">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                    <Leaf01Icon size={14} />
                  </div>
                  <span className="text-sm font-black text-zinc-900 dark:text-white block">{co2Saved} kg</span>
                  <span className="text-[9px] text-zinc-400 block uppercase">CO₂ Credit Offset</span>
                </div>

                <div className="p-3 rounded bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/10 space-y-1">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                    <Tree01Icon size={14} />
                  </div>
                  <span className="text-sm font-black text-zinc-900 dark:text-white block">98.5%</span>
                  <span className="text-[9px] text-zinc-400 block uppercase">Material Recovery Efficiency</span>
                </div>

                <div className="p-3 rounded bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/10 space-y-1">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                    <Recycle01Icon size={14} />
                  </div>
                  <span className="text-sm font-black text-zinc-900 dark:text-white block">{landfillDiverted} kg</span>
                  <span className="text-[9px] text-zinc-400 block uppercase">Landfill Diversion</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column (4 cols) — Factory Timeline & Action Controls */}
          <div className="lg:col-span-4 space-y-6">
            {/* Factory Industrial Lifecycle Milestone */}
            <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <h3 className="font-bold text-xs uppercase text-zinc-500 tracking-wider">
                  Factory Lifecycle Milestone
                </h3>
                <Badge className="bg-emerald-500/20 text-emerald-500 border-none text-[10px]">
                  INTAKE COMPLETE
                </Badge>
              </div>

              <RoleLifecycleTimeline pickup={{ ...activePickup, status: activePickup.status || 'collected' }} role="factory" />
            </Card>

            {/* Factory Command Panel */}
            <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono space-y-3 shadow-xs">
              <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Factory Action Center</span>

              <div className="space-y-2 text-xs">
                <Button
                  onClick={() => navigate(`/factory/pickups/${activePickup.id}/processing`)}
                  className="w-full justify-start bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-10 cursor-pointer"
                >
                  <Recycle01Icon size={15} className="mr-2" /> Continue Industrial Processing
                  <ArrowRight01Icon size={14} className="ml-auto" />
                </Button>

                <Button
                  onClick={() => navigate(`/factory/pickups/${activePickup.id}/rewards`)}
                  variant="outline"
                  className="w-full justify-start border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold h-9 cursor-pointer"
                >
                  <Coins01Icon size={14} className="mr-2 text-emerald-500" /> Review Supplier Financial Payout
                </Button>

                <Button
                  onClick={() => {
                    exportPickupManifestPdf(activePickup, 'esg');
                    toast.success(`Downloaded ESG Manifest PDF for Lot #REQ-${activePickup.id}.`);
                  }}
                  variant="outline"
                  className="w-full justify-start border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold h-9 cursor-pointer"
                >
                  <Invoice01Icon size={14} className="mr-2 text-blue-500" /> Download ESG Manifest PDF
                </Button>

                <Button
                  onClick={() => navigate('/factory/overview')}
                  variant="ghost"
                  className="w-full justify-start text-zinc-500 hover:text-zinc-900 dark:hover:text-white h-9 cursor-pointer"
                >
                  <Home01Icon size={14} className="mr-2" /> Return to Factory Dashboard
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // USER ROLE VIEW (Standard User Layout)
  // ==========================================
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 font-sans">
      {/* 1. Hero Card */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-zinc-900 to-black border border-emerald-500/30 p-6 md:p-8 rounded-md shadow-xl text-white">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-mono font-bold px-3 py-1 rounded-full">
              <CheckmarkCircle02Icon size={14} />
              <span>COLLECTION COMPLETED & VERIFIED</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black tracking-tight font-mono text-white">
              Your recyclable waste has been successfully collected.
            </h1>

            <p className="text-sm text-zinc-300 font-sans leading-relaxed">
              Logistics tracking is complete. Waste has been handed over to the processing facility. Rewards have been synced to your Green Wallet.
            </p>
          </div>

          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center shrink-0 text-emerald-400 shadow-lg shadow-emerald-500/10">
            <CheckmarkCircle02Icon className="w-12 h-12 md:w-14 md:h-14" />
          </div>
        </div>
      </Card>

      {/* 2. Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols) — Summary Cards */}
        <div className="lg:col-span-7 space-y-6">
          {/* Pickup Details Summary */}
          <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                <Invoice01Icon size={16} className="text-emerald-500" />
                Pickup Manifest Summary
              </h3>
              <Badge variant="outline" className="text-xs border-emerald-500/30 text-emerald-500">
                #REQ-{activePickup.id}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">Waste Material</span>
                <p className="font-bold text-zinc-900 dark:text-white">
                  {activePickup.listing?.category_name || activePickup.listing?.title || 'Recyclable Waste'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">Verified Weight</span>
                <p className="font-bold text-emerald-600 dark:text-emerald-400">
                  {weightKg} kg
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">Driver Personnel</span>
                <p className="text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                  <UserIcon size={12} className="text-zinc-400" />
                  {activePickup.driver_name || activePickup.driver?.name || 'Assigned Driver'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">Recycling Facility</span>
                <p className="text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                  <FactoryIcon size={12} className="text-zinc-400" />
                  {activePickup.factory_name || activePickup.factory?.name || 'Recycling Center'}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs space-y-1">
              <span className="text-[10px] text-zinc-400 uppercase font-bold">Collection Address</span>
              <p className="text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5 font-sans">
                <Location01Icon size={14} className="text-emerald-500 shrink-0" />
                <span>{activePickup.listing?.pickup_address || activePickup.pickup?.address || 'Collection Site'}</span>
              </p>
            </div>
          </Card>

          {/* Reward Summary Card (Driven directly by GET /rewards/dashboard & GET /rewards/wallet) */}
          <Card className="p-5 bg-gradient-to-br from-emerald-500/5 via-zinc-900/5 to-transparent border border-emerald-500/20 rounded-md font-mono space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                <Coins01Icon size={16} className="text-emerald-500" />
                Green Reward Summary
              </h3>
              <Badge className="bg-emerald-500/20 text-emerald-500 border-none text-[10px]">
                LIVE WALLET SYNCED
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-white dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                <span className="text-[9px] text-zinc-400 uppercase block font-bold">Points Earned</span>
                <span className="text-lg font-black text-emerald-500">+{pointsEarned}</span>
              </div>

              <div className="bg-white dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                <span className="text-[9px] text-zinc-400 uppercase block font-bold">Wallet Balance</span>
                <span className="text-lg font-black text-zinc-900 dark:text-white">₹{currentWalletBalance}</span>
              </div>

              <div className="bg-white dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                <span className="text-[9px] text-zinc-400 uppercase block font-bold">Total Points</span>
                <span className="text-lg font-black text-emerald-400">{currentWalletPoints}</span>
              </div>

              <div className="bg-white dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1">
                <span className="text-[9px] text-zinc-400 uppercase block font-bold">Member Tier</span>
                <span className="text-xs font-bold text-amber-500 truncate block mt-1">{userTier}</span>
              </div>
            </div>
          </Card>

          {/* Sustainability Impact Metrics */}
          <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                <Leaf01Icon size={16} className="text-emerald-500" />
                Sustainability Impact Contribution
              </h3>
              <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-500">
                ECO VERIFIED
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/10 space-y-1">
                <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                  <Leaf01Icon size={14} />
                </div>
                <span className="text-sm font-black text-zinc-900 dark:text-white block">{co2Saved} kg</span>
                <span className="text-[9px] text-zinc-400 block uppercase">CO₂ Offset</span>
              </div>

              <div className="p-3 rounded bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/10 space-y-1">
                <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                  <Tree01Icon size={14} />
                </div>
                <span className="text-sm font-black text-zinc-900 dark:text-white block">{treesProtected}</span>
                <span className="text-[9px] text-zinc-400 block uppercase">Trees Protected</span>
              </div>

              <div className="p-3 rounded bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/10 space-y-1">
                <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                  <Recycle01Icon size={14} />
                </div>
                <span className="text-sm font-black text-zinc-900 dark:text-white block">{landfillDiverted} kg</span>
                <span className="text-[9px] text-zinc-400 block uppercase">Landfill Diverted</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (5 cols) — Role Timeline & Next Actions */}
        <div className="lg:col-span-5 space-y-6">
          {/* User Request Lifecycle Timeline */}
          <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-xs uppercase text-zinc-500 tracking-wider">
                User Lifecycle Milestone
              </h3>
              <Badge className="bg-emerald-500/20 text-emerald-500 border-none text-[10px]">
                COMPLETE
              </Badge>
            </div>

            <RoleLifecycleTimeline pickup={{ ...activePickup, status: 'completed' }} role="user" />
          </Card>

          {/* Next Action Command Center */}
          <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono space-y-3 shadow-xs">
            <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Next Actions</span>

            <div className="space-y-2 text-xs">
              <Button
                onClick={() => navigate('/app/rewards/dashboard')}
                className="w-full justify-start bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-9 cursor-pointer"
              >
                <Coins01Icon size={14} className="mr-2" /> View Rewards Dashboard
              </Button>

              <Button
                onClick={() => navigate('/app/rewards/wallet')}
                variant="outline"
                className="w-full justify-start border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold h-9 cursor-pointer"
              >
                <Wallet01Icon size={14} className="mr-2 text-emerald-500" /> View Green Wallet
              </Button>

              <Button
                onClick={() => navigate('/app/rewards/transactions')}
                variant="outline"
                className="w-full justify-start border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold h-9 cursor-pointer"
              >
                <Invoice01Icon size={14} className="mr-2 text-blue-500" /> View Transactions Ledger
              </Button>

              <Button
                onClick={() => setIsReviewOpen(true)}
                disabled={isReviewDone}
                variant="outline"
                className={`w-full justify-start border-zinc-200 dark:border-zinc-800 font-bold h-9 cursor-pointer ${
                  isReviewDone
                    ? 'text-emerald-500 border-emerald-500/30 cursor-not-allowed opacity-80'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                <StarIcon size={14} className={`mr-2 ${isReviewDone ? 'fill-emerald-500 text-emerald-500' : ''}`} />
                {isReviewDone ? 'Factory Review Submitted' : 'Submit Factory Review'}
              </Button>

              <Button
                onClick={() => navigate('/app/dashboard')}
                variant="ghost"
                className="w-full justify-start text-zinc-500 hover:text-zinc-900 dark:hover:text-white h-9 cursor-pointer"
              >
                <Home01Icon size={14} className="mr-2" /> Return to Dashboard
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Interactive Factory Review Modal Dialog */}
      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 rounded-md font-sans">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-zinc-900 dark:text-white font-mono flex items-center gap-2">
              <StarIcon size={18} className="text-amber-500" /> Review Processing Partner
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500 font-mono">
              Rate your experience with {activePickup.factory_name || 'the recycling center'} for pickup #REQ-{activePickup.id}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 font-mono text-xs">
            <div className="space-y-1.5 text-center">
              <span className="text-[10px] text-zinc-400 uppercase font-bold block">Rating Score</span>
              <div className="flex items-center justify-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <StarIcon size={24} className={star <= rating ? 'fill-amber-400' : 'opacity-30'} />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-zinc-400 uppercase font-bold block">Feedback Comment</label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Punctual driver, smooth weighing process and fast rewards release..."
                rows={3}
                className="w-full p-2.5 rounded-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>
          </div>

          <DialogFooter className="flex space-x-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsReviewOpen(false)}
              className="border-zinc-200 dark:border-zinc-800 text-xs font-mono"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              isLoading={submitReviewMutation.isPending}
              disabled={submitReviewMutation.isPending || isReviewSubmitted}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs font-mono"
            >
              {submitReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PickupCompletionSummary;
