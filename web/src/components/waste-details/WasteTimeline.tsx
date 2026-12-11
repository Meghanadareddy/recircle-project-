import React from 'react';
import {
  Tick02Icon,
  Clock01Icon,
  FactoryIcon,
  DeliveryTruck01Icon,
  Wallet02Icon,
  CleanIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface WasteTimelineProps {
  listing: any;
  pickup?: any;
}

export const WasteTimeline: React.FC<WasteTimelineProps> = ({ listing, pickup }) => {
  const currentStatus = (pickup?.status || listing?.status || 'draft').toLowerCase();

  // Construct dynamic lifecycle milestones based on backend database state
  const stages = [
    {
      key: 'created',
      title: 'Listing Created & Drafted',
      desc: 'Material details and quantity specified by lister.',
      timestamp: listing?.created_at
        ? new Date(listing.created_at).toLocaleString()
        : 'Initial stage',
      actor: 'Lister User',
      icon: CleanIcon,
      isDone: true,
    },
    {
      key: 'published',
      title: 'Listing Published to Marketplace Stream',
      desc: 'Available for verification and pickup requests from partner factories.',
      timestamp: listing?.created_at
        ? new Date(listing.created_at).toLocaleString()
        : 'Active',
      actor: 'System Auto-Publish',
      icon: Clock01Icon,
      isDone: currentStatus !== 'draft',
    },
    {
      key: 'requested',
      title: 'Factory Collection Offer Received',
      desc: pickup?.factory
        ? `Collection request received from ${pickup.factory.name}. Offered Rate: ₹${pickup.offered_price || 0}`
        : 'Awaiting factory center offers.',
      timestamp: pickup?.created_at
        ? new Date(pickup.created_at).toLocaleString()
        : 'Pending offers',
      actor: pickup?.factory?.name || 'Partner Factory',
      icon: FactoryIcon,
      isDone: ['requested', 'accepted', 'scheduled', 'in_transit', 'collected', 'completed'].includes(currentStatus),
    },
    {
      key: 'scheduled',
      title: 'Pickup Logistics Scheduled & Driver Assigned',
      desc: pickup?.scheduled_date
        ? `Scheduled Window: ${pickup.scheduled_date} (${pickup.scheduled_time_slot || '09:00 AM'}). Driver: ${pickup.driver_name || 'Assigned'}.`
        : 'Logistics scheduling in progress.',
      timestamp: pickup?.scheduled_date || 'Pending dispatch',
      actor: pickup?.driver_name || 'Dispatched Team',
      icon: DeliveryTruck01Icon,
      isDone: ['accepted', 'scheduled', 'in_transit', 'collected', 'completed'].includes(currentStatus),
    },
    {
      key: 'completed',
      title: 'Waste Collected & Rewards Credited',
      desc: 'Material verified at factory processing hub. Points added to wallet.',
      timestamp: pickup?.completed_at
        ? new Date(pickup.completed_at).toLocaleString()
        : 'Final completion',
      actor: 'Enterprise Rewards System',
      icon: Wallet02Icon,
      isDone: currentStatus === 'completed',
    },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Clock01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Lifecycle Milestone Timeline
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
          AUDIT TRAIL
        </Badge>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200 dark:before:bg-zinc-800">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          return (
            <div key={idx} className="relative flex items-start space-x-3.5 group">
              {/* Dot Icon */}
              <div
                className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] ring-4 ring-white dark:ring-zinc-900 transition-all ${
                  stage.isDone
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'
                }`}
              >
                {stage.isDone ? <Tick02Icon size={12} /> : <Icon size={12} />}
              </div>

              {/* Stage Detail Card */}
              <div className="flex-1 space-y-1 bg-zinc-50/50 dark:bg-zinc-950/50 p-3 rounded-md border border-zinc-200/60 dark:border-zinc-800/60">
                <div className="flex items-center justify-between">
                  <h4
                    className={`text-xs font-bold font-mono tracking-tight ${
                      stage.isDone ? 'text-zinc-900 dark:text-white' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {stage.title}
                  </h4>
                  <span className="text-[10px] font-mono text-zinc-400">{stage.timestamp}</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{stage.desc}</p>
                <div className="pt-1 text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                  <span>Actor:</span>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">{stage.actor}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
