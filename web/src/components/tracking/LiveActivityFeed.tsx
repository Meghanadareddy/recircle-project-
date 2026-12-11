import React from 'react';
import { motion } from 'framer-motion';
import {
  Route01Icon,
  DeliveryTruck01Icon,
  Recycle01Icon,
  Location01Icon,
  FactoryIcon,
  Clock01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface LiveActivityFeedProps {
  events: any[];
}

// Timeline stages for pickup lifecycle
const LIFECYCLE_STAGES = [
  { key: 'pending', label: 'Request Submitted', desc: 'Pickup request created and awaiting factory review', icon: Recycle01Icon },
  { key: 'accepted', label: 'Request Accepted', desc: 'Factory accepted the pickup request', icon: Recycle01Icon },
  { key: 'scheduled', label: 'Driver Assigned', desc: 'Logistics driver assigned and scheduled', icon: DeliveryTruck01Icon },
  { key: 'in_transit', label: 'Driver En Route', desc: 'Driver is on the way to the pickup location', icon: Route01Icon },
  { key: 'arrived', label: 'Arrived at Pickup', desc: 'Driver has arrived at the collection site', icon: Location01Icon },
  { key: 'loaded', label: 'Waste Loaded', desc: 'Waste materials loaded onto the vehicle', icon: Recycle01Icon },
  { key: 'to_factory', label: 'Traveling to Factory', desc: 'Driver heading to recycling facility', icon: FactoryIcon },
  { key: 'completed', label: 'Delivered & Completed', desc: 'Waste delivered and pickup completed', icon: Recycle01Icon },
];

export const LiveActivityFeed: React.FC<LiveActivityFeedProps> = ({ events = [] }) => {
  // Determine current stage from events
  const latestEvent = events[0];
  const currentStatus = (latestEvent?.status || latestEvent?.type || 'in_transit').toLowerCase().replace('_update', '');
  const currentIdx = LIFECYCLE_STAGES.findIndex((s) => s.key === currentStatus);
  const activeIdx = currentIdx >= 0 ? currentIdx : 3; // Default to 'in_transit'

  return (
    <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}>
      <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm font-mono text-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-4">
          <div className="flex items-center space-x-2">
            <Route01Icon size={16} className="text-emerald-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
              Pickup Progress Timeline
            </h3>
          </div>
          <span className="text-[10px] text-zinc-400 font-mono">{activeIdx + 1}/{LIFECYCLE_STAGES.length} Stages</span>
        </div>

        {/* Vertical Timeline */}
        <div className="space-y-0 pl-1">
          {LIFECYCLE_STAGES.map((stage, idx) => {
            const isCompleted = idx <= activeIdx;
            const isCurrent = idx === activeIdx;
            const Icon = stage.icon;

            return (
              <div key={stage.key} className="flex items-start gap-3.5">
                {/* Timeline connector */}
                <div className="flex flex-col items-center shrink-0">
                  <motion.div
                    animate={isCurrent ? { scale: [1, 1.15, 1] } : {}}
                    transition={isCurrent ? { repeat: Infinity, duration: 2, ease: 'easeInOut' } : {}}
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300
                      ${isCurrent
                        ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/25'
                        : isCompleted
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500'
                          : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-400'
                      }
                    `}
                  >
                    <Icon size={14} />
                  </motion.div>
                  {idx < LIFECYCLE_STAGES.length - 1 && (
                    <div className={`w-0.5 h-8 my-0.5 rounded-full transition-colors duration-300 ${
                      isCompleted ? 'bg-emerald-500/30' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`} />
                  )}
                </div>

                {/* Stage content */}
                <div className="pt-1.5 pb-4 min-w-0">
                  <p className={`text-[11px] font-bold ${
                    isCurrent ? 'text-emerald-600 dark:text-emerald-400' :
                    isCompleted ? 'text-zinc-800 dark:text-zinc-200' :
                    'text-zinc-400'
                  }`}>
                    {stage.label}
                  </p>
                  <p className={`text-[10px] mt-0.5 ${
                    isCompleted ? 'text-zinc-500' : 'text-zinc-400/60'
                  }`}>
                    {stage.desc}
                  </p>
                  {isCurrent && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-1.5 flex items-center gap-1 text-emerald-500"
                    >
                      <Clock01Icon size={10} />
                      <span className="text-[9px] font-bold">In Progress</span>
                    </motion.div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </motion.div>
  );
};
