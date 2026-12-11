import React from 'react';
import {
  Analytics01Icon,
  CleanIcon,
  Camera01Icon,
  FactoryIcon,
  DeliveryTruck01Icon,
  Wallet02Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { EmptyActivityState } from './EmptyActivityState';

interface ActivityFeedProps {
  listing: any;
  pickup?: any;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ listing, pickup }) => {
  const events = [];

  if (listing?.created_at) {
    events.push({
      id: 1,
      title: 'Listing Created',
      description: `Waste listing "${listing.title}" added to inventory with ${listing.quantity_kg || 0} ${listing.quantity_unit || 'KG'}.`,
      timestamp: new Date(listing.created_at).toLocaleString(),
      actor: 'Lister User',
      icon: CleanIcon,
      type: 'user',
    });
  }

  if (listing?.images && listing.images.length > 0) {
    events.push({
      id: 2,
      title: 'Images Uploaded & Processed',
      description: `${listing.images.length} verification photos uploaded to Cloudinary CDN.`,
      timestamp: new Date(listing.created_at).toLocaleString(),
      actor: 'Lister User',
      icon: Camera01Icon,
      type: 'media',
    });
  }

  if (pickup?.created_at) {
    events.push({
      id: 3,
      title: 'Factory Collection Request Received',
      description: `Factory ${pickup.factory?.name || ''} submitted a pickup offer of ₹${pickup.offered_price || 0}.`,
      timestamp: new Date(pickup.created_at).toLocaleString(),
      actor: pickup.factory?.name || 'Partner Factory',
      icon: FactoryIcon,
      type: 'factory',
    });
  }

  if (pickup?.scheduled_date) {
    events.push({
      id: 4,
      title: 'Logistics Schedule & Driver Assigned',
      description: `Driver ${pickup.driver_name || 'Assigned'} scheduled for pickup window ${pickup.scheduled_date}.`,
      timestamp: pickup.scheduled_date,
      actor: pickup.driver_name || 'Dispatched Driver',
      icon: DeliveryTruck01Icon,
      type: 'driver',
    });
  }

  if (listing?.status?.toLowerCase() === 'completed') {
    events.push({
      id: 5,
      title: 'Reward Credited & Carbon Offset Logged',
      description: 'Points successfully added to wallet after factory weight verification.',
      timestamp: pickup?.completed_at ? new Date(pickup.completed_at).toLocaleString() : 'Completed',
      actor: 'Enterprise System',
      icon: Wallet02Icon,
      type: 'reward',
    });
  }

  if (events.length === 0) {
    return <EmptyActivityState />;
  }

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Analytics01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Activity & Audit Log ({events.length})
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono border-zinc-300 dark:border-zinc-800 text-zinc-500">
          REAL-TIME FEED
        </Badge>
      </div>

      <div className="space-y-3">
        {events.map((ev) => {
          const Icon = ev.icon;
          return (
            <div
              key={ev.id}
              className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 flex items-start space-x-3 text-xs"
            >
              <div className="p-2 rounded bg-white dark:bg-zinc-900 text-emerald-500 border border-zinc-200 dark:border-zinc-800 shrink-0 mt-0.5">
                <Icon size={16} />
              </div>
              <div className="flex-1 space-y-0.5 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-zinc-900 dark:text-white">{ev.title}</h4>
                  <span className="text-[10px] font-mono text-zinc-400">{ev.timestamp}</span>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400 text-[11px] leading-relaxed">{ev.description}</p>
                <span className="text-[10px] font-mono text-zinc-400 block pt-0.5">
                  Actor: <strong className="text-zinc-700 dark:text-zinc-300">{ev.actor}</strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
