import React from 'react';
import { motion } from 'framer-motion';
import {
  PackageIcon,
  DeliveryTruck01Icon,
  CheckmarkCircle02Icon,
  SparklesIcon,
  Leaf01Icon,
} from 'hugeicons-react';

interface ListingsOverviewProps {
  listings: any[];
}

export const ListingsOverview: React.FC<ListingsOverviewProps> = ({ listings }) => {
  const activeListings = listings.filter((l) => {
    const s = String(l.status || '').toLowerCase();
    return !s.includes('cancel') && s !== 'deleted' && !l.deleted_at;
  });
  const totalCount = activeListings.length;
  const activeCount = listings.filter((l) => ['requested', 'scheduled', 'in_transit'].includes(l.status)).length;
  const completedCount = listings.filter((l) => l.status === 'completed').length;
  const pendingCount = listings.filter((l) => l.status === 'created' || l.status === 'pending' || l.status === 'draft').length;

  const totalWeightKg = activeListings.reduce((acc, curr) => acc + (parseFloat(String(curr?.quantity_kg || 0)) || 0), 0);
  const totalPoints = activeListings.reduce((acc, curr) => {
    const rate = parseFloat(String(curr?.category?.reward_rate_per_kg || 100)) || 100;
    return acc + Math.round((parseFloat(String(curr?.quantity_kg || 0)) || 0) * rate);
  }, 0);

  // Carbon math: 1 kg recycled waste saves ~1.5 kg CO₂ & equivalent trees
  const co2SavedKg = (totalWeightKg * 1.5).toFixed(1);
  const treesSaved = (totalWeightKg * 0.05).toFixed(1);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 my-4">
      {/* 1. Total Listings */}
      <motion.div
        whileHover={{ y: -2 }}
        className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase font-bold text-zinc-400 dark:text-zinc-500">
            Total Submissions
          </span>
          <div className="w-7 h-7 rounded-sm bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <PackageIcon size={16} />
          </div>
        </div>
        <div className="mt-2 text-2xl font-black font-mono text-zinc-900 dark:text-white">
          {totalCount}
        </div>
        <div className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-1">
          Total Weight: {totalWeightKg.toFixed(1)} KG
        </div>
      </motion.div>

      {/* 2. Active Pickups */}
      <motion.div
        whileHover={{ y: -2 }}
        className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase font-bold text-zinc-400 dark:text-zinc-500">
            Active Logistics
          </span>
          <div className="w-7 h-7 rounded-sm bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <DeliveryTruck01Icon size={16} />
          </div>
        </div>
        <div className="mt-2 text-2xl font-black font-mono text-blue-600 dark:text-blue-400">
          {activeCount}
        </div>
        <div className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-1">
          {pendingCount} Pending Dispatch
        </div>
      </motion.div>

      {/* 3. Completed Recycling */}
      <motion.div
        whileHover={{ y: -2 }}
        className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase font-bold text-zinc-400 dark:text-zinc-500">
            Completed Cycles
          </span>
          <div className="w-7 h-7 rounded-sm bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckmarkCircle02Icon size={16} />
          </div>
        </div>
        <div className="mt-2 text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
          {completedCount}
        </div>
        <div className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-1">
          Verified & Processed
        </div>
      </motion.div>

      {/* 4. Total Rewards Earned */}
      <motion.div
        whileHover={{ y: -2 }}
        className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase font-bold text-zinc-400 dark:text-zinc-500">
            Reward Wallet
          </span>
          <div className="w-7 h-7 rounded-sm bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <SparklesIcon size={16} />
          </div>
        </div>
        <div className="mt-2 text-xl font-black font-mono text-amber-600 dark:text-amber-400 truncate">
          +{totalPoints.toLocaleString()}
        </div>
        <div className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-1">
          PTS Accumulated
        </div>
      </motion.div>

      {/* 5. Carbon Impact */}
      <motion.div
        whileHover={{ y: -2 }}
        className="p-4 col-span-2 sm:col-span-1 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-emerald-500/10 border border-emerald-300 dark:border-emerald-700/60 rounded-sm shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase font-bold text-emerald-700 dark:text-emerald-300">
            Carbon Impact
          </span>
          <div className="w-7 h-7 rounded-sm bg-emerald-500 text-white flex items-center justify-center shadow-xs">
            <Leaf01Icon size={16} />
          </div>
        </div>
        <div className="mt-2 text-xl font-black font-mono text-emerald-700 dark:text-emerald-300">
          -{co2SavedKg} kg
        </div>
        <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 mt-1">
          CO₂ Offset • {treesSaved} Trees
        </div>
      </motion.div>
    </div>
  );
};
