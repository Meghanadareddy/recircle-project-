import React from 'react';
import { TimelineNode } from './TimelineNode';
import { useAuthStore } from '../../store/authStore';

export interface RoleLifecycleTimelineProps {
  pickup: any;
  role?: 'user' | 'factory' | 'admin';
  onOpenDialog?: () => void;
}

export const RoleLifecycleTimeline: React.FC<RoleLifecycleTimelineProps> = ({
  pickup,
  role: overrideRole,
  onOpenDialog,
}) => {
  const { user } = useAuthStore();
  const activeRole = overrideRole || (user?.role as 'user' | 'factory' | 'admin') || 'user';

  const listing = pickup?.listing || pickup?.waste_listing;
  const listingStatus = (listing?.status || '').toLowerCase();
  const rawStatus = (pickup?.status || listingStatus || 'pending').toLowerCase();

  const rawStatusToCanonicalMap: Record<string, string> = {
    completed: 'completed',
    collected: 'collected',
    waste_collected: 'collected',
    processing: 'processing',
    recycled: 'processing',
    in_transit: 'driver_assigned',
    arrived: 'driver_assigned',
    driver_assigned: 'driver_assigned',
    scheduled: 'scheduled',
    accepted: 'accepted',
    requested: 'pending',
    pending: 'pending',
    cancelled: 'cancelled',
    rejected: 'rejected',
  };

  const currentStatus = rawStatusToCanonicalMap[rawStatus] || rawStatus || 'pending';
  const processingStage = (pickup?.processing_stage || pickup?.processing_status || 'received').toLowerCase();

  // Define role-specific workflow stages
  const userStages = [
    { key: 'pending', label: 'Request Submitted' },
    { key: 'accepted', label: 'Factory Accepted' },
    { key: 'scheduled', label: 'Pickup Scheduled' },
    { key: 'driver_assigned', label: 'Driver Assigned & En Route' },
    { key: 'collected', label: 'Waste Collected' },
    { key: 'reward_granted', label: 'Reward Granted' },
    { key: 'completed', label: 'Completed' },
  ];

  const factoryStages = [
    { key: 'accepted', label: 'Accepted' },
    { key: 'scheduled', label: 'Scheduled' },
    { key: 'driver_assigned', label: 'Driver Assigned' },
    { key: 'collected', label: 'Waste Collected' },
    { key: 'sorting', label: 'Material Sorting' },
    { key: 'inspection', label: 'Quality Inspection' },
    { key: 'processing', label: 'Industrial Processing' },
    { key: 'quality_check', label: 'Quality Check' },
    { key: 'rewards_approval', label: 'Reward Approval' },
    { key: 'completed', label: 'Completed' },
  ];

  const adminStages = [
    { key: 'pending', label: 'Request Logged' },
    { key: 'accepted', label: 'Factory Accepted' },
    { key: 'scheduled', label: 'Logistics Scheduled' },
    { key: 'in_transit', label: 'Driver En Route' },
    { key: 'collected', label: 'Waste Collected' },
    { key: 'processing', label: 'Industrial Processing' },
    { key: 'rewards_approval', label: 'Reward Approval' },
    { key: 'completed', label: 'Audit Complete' },
  ];

  const stages = activeRole === 'factory' ? factoryStages : (activeRole === 'admin' ? adminStages : userStages);

  // Status mapping to stage indices
  const userStatusMap: Record<string, number> = {
    created: 0,
    draft: 0,
    active: 0,
    pending: 0,
    requested: 0,
    accepted: 1,
    scheduled: 2,
    driver_assigned: 3,
    in_transit: 3,
    arrived: 3,
    collected: 4,
    waste_collected: 4,
    sorting: 4,
    processing: 5,
    recycled: 5,
    reward_granted: 5,
    completed: 6,
  };

  const factoryStatusMap: Record<string, number> = {
    pending: 0,
    accepted: 0,
    scheduled: 1,
    driver_assigned: 2,
    in_transit: 2,
    arrived: 2,
    collected: 3,
    waste_collected: 3,
    sorting: 4,
    inspection: 5,
    processing: 6,
    quality_check: 7,
    rewards_approval: 8,
    recycled: 8,
    completed: 9,
  };

  const adminStatusMap: Record<string, number> = {
    pending: 0,
    accepted: 1,
    scheduled: 2,
    in_transit: 3,
    collected: 4,
    processing: 5,
    recycled: 6,
    completed: 7,
  };

  const statusMap = activeRole === 'factory' ? factoryStatusMap : (activeRole === 'admin' ? adminStatusMap : userStatusMap);

  // Determine current active stage index
  let currentIndex = statusMap[currentStatus] ?? 0;
  if (activeRole === 'factory' && (currentStatus === 'collected' || currentStatus === 'processing')) {
    if (processingStage === 'sorting') currentIndex = 4;
    else if (processingStage === 'inspection') currentIndex = 5;
    else if (processingStage === 'processing') currentIndex = 6;
    else if (processingStage === 'quality_check') currentIndex = 7;
    else if (processingStage === 'recycled') currentIndex = 8;
  }

  return (
    <div className="space-y-1 font-mono text-xs cursor-pointer" onClick={onOpenDialog}>
      <div className="relative pl-3 border-l-2 border-zinc-200 dark:border-zinc-800 space-y-2">
        {stages.map((st, idx) => {
          const isCompleted = idx < currentIndex || currentStatus === 'completed';
          const isCurrent = idx === currentIndex && currentStatus !== 'completed';

          return (
            <TimelineNode
              key={st.key}
              label={st.label}
              isCompleted={isCompleted}
              isCurrent={isCurrent}
            />
          );
        })}
      </div>
    </div>
  );
};
