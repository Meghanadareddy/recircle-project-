import React, { useState } from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { PickupLifecycleTimeline } from './PickupLifecycleTimeline';
import { FactorySummaryCard } from './FactorySummaryCard';
import { DriverStatusCard } from './DriverStatusCard';
import { RewardStatusCard } from './RewardStatusCard';
import { SustainabilityImpactCard } from './SustainabilityImpactCard';
import { PickupProgressRing } from './PickupProgressRing';
import { PickupActions } from './PickupActions';
import { TimelineDialog } from './TimelineDialog';

interface PickupTimelineCardProps {
  pickup: any;
}

export const PickupTimelineCard: React.FC<PickupTimelineCardProps> = ({ pickup }) => {
  const [isTimelineModalOpen, setIsTimelineModalOpen] = useState(false);

  const listing = pickup?.listing || pickup?.waste_listing;
  const listingStatus = (listing?.status || '').toLowerCase();
  const rawStatus = (pickup?.status || listingStatus || 'pending').toLowerCase();
  
  const statusMap: Record<string, string> = {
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

  const status = statusMap[rawStatus] || rawStatus || 'pending';

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'completed':
        return <Badge className="bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 text-xs font-mono font-bold">COMPLETED</Badge>;
      case 'collected':
      case 'waste_collected':
        return <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-mono font-bold">WASTE COLLECTED</Badge>;
      case 'in_transit':
      case 'driver_assigned':
        return <Badge className="bg-amber-500/20 text-amber-500 border border-amber-500/40 text-xs font-mono font-bold">EN ROUTE</Badge>;
      case 'scheduled':
        return <Badge className="bg-sky-500/20 text-sky-400 border border-sky-500/40 text-xs font-mono font-bold">SCHEDULED</Badge>;
      case 'accepted':
        return <Badge className="bg-purple-500/20 text-purple-400 border border-purple-500/40 text-xs font-mono font-bold">ACCEPTED</Badge>;
      case 'processing':
        return <Badge className="bg-blue-500/20 text-blue-500 border border-blue-500/40 text-xs font-mono font-bold">PROCESSING</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="border-red-500/40 text-red-500 text-xs font-mono">CANCELLED</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="border-rose-500/40 text-rose-500 text-xs font-mono">REJECTED</Badge>;
      default:
        return <Badge variant="outline" className="border-emerald-500/30 text-emerald-500 text-xs font-mono font-bold">PENDING APPROVAL</Badge>;
    }
  };

  const categoryName = typeof listing?.category_name === 'string'
    ? listing.category_name
    : (typeof listing?.category?.name === 'string'
      ? listing.category.name
      : (typeof pickup?.category?.name === 'string' ? pickup.category.name : 'Recyclable Waste'));
  const weightKg = listing?.quantity_kg || listing?.quantity || pickup?.quantity_kg || pickup?.actual_weight_kg || 25;
  const unit = listing?.quantity_unit || 'KG';

  const scheduledDate = pickup.scheduled_date 
    ? new Date(pickup.scheduled_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Schedule Pending';

  const scheduledSlot = pickup.scheduled_time_slot ? ` (${pickup.scheduled_time_slot})` : '';

  const offeredPrice = pickup.offered_price ? Number(pickup.offered_price) : 0;
  const rewardPoints = offeredPrice > 0 ? offeredPrice : Math.round(Number(weightKg) * 6);

  const factoryData = pickup.factory || {
    name: pickup.factory_name || 'Verified Processing Partner',
    address: pickup.waste_listing?.pickup_address || 'Local Facility',
    city: pickup.waste_listing?.pickup_city || 'City Center',
  };

  const driverData = (pickup.driver_name || pickup.driver) ? {
    name: pickup.driver_name || pickup.driver?.name,
    phone: pickup.driver_phone || pickup.driver?.phone,
    vehicle: pickup.vehicle_number || pickup.driver?.vehicle,
  } : null;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono">
      {/* Top Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center space-x-2">
            <h3 className="font-black text-sm text-zinc-900 dark:text-white">
              PICKUP #{pickup.id}
            </h3>
            {getStatusBadge(status)}
          </div>
          <p className="text-xs text-zinc-500">
            {categoryName} • {weightKg} {unit} • Scheduled: {scheduledDate}{scheduledSlot}
          </p>
        </div>

        <PickupProgressRing status={status} />
      </div>

      {/* Main Content Split (Timeline left, Details right) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left Interactive Timeline (5 cols) */}
        <div className="md:col-span-5 border-r-0 md:border-r border-zinc-100 dark:border-zinc-800 pr-0 md:pr-4">
          <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-2">Live Logistics Lifecycle</span>
          <PickupLifecycleTimeline
            pickup={pickup}
            onOpenDialog={() => setIsTimelineModalOpen(true)}
          />
        </div>

        {/* Right Details Widgets (7 cols) */}
        <div className="md:col-span-7 space-y-3">
          <FactorySummaryCard factory={factoryData} />
          <DriverStatusCard driver={driverData} />
          <RewardStatusCard points={rewardPoints} status={status} />
          <SustainabilityImpactCard weightKg={Number(weightKg)} />
        </div>
      </div>

      {/* Card Action Center Footer */}
      <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2">
        <PickupActions
          pickup={pickup}
          onOpenTimelineDialog={() => setIsTimelineModalOpen(true)}
        />
      </div>

      {/* Audit History Timeline Dialog Modal */}
      <TimelineDialog
        isOpen={isTimelineModalOpen}
        onClose={() => setIsTimelineModalOpen(false)}
        pickup={pickup}
      />
    </Card>
  );
};
