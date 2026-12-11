import React from 'react';
import { motion } from 'framer-motion';
import { Clock01Icon, Compass01Icon, Wifi01Icon, DashboardSquare01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface TrackingKpiGridProps {
  eta: string;
  currentPosition?: any;
  routeData?: { distance: number; duration: number } | null;
  lastUpdated?: string | null;
}

function formatDistance(meters?: number) {
  if (!meters) return '--';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDuration(seconds?: number) {
  if (!seconds) return '--';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return `${hours}h ${rem}m`;
}

function timeAgo(isoString?: string | null): string {
  if (!isoString) return '--';
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diff < 5) return 'Live';
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  return `${Math.floor(diff / 3600)}h`;
}

export const TrackingKpiGrid: React.FC<TrackingKpiGridProps> = ({ eta, currentPosition, routeData, lastUpdated }) => {
  const speed = currentPosition?.speed != null ? `${currentPosition.speed} km/h` : '--';

  const kpis = [
    {
      label: 'Estimated Arrival',
      value: routeData?.duration ? formatDuration(routeData.duration) : eta || '--',
      icon: Clock01Icon,
      color: 'text-amber-500',
      bg: 'bg-amber-500/8',
    },
    {
      label: 'Distance Remaining',
      value: routeData?.distance ? formatDistance(routeData.distance) : '--',
      icon: Compass01Icon,
      color: 'text-blue-500',
      bg: 'bg-blue-500/8',
    },
    {
      label: 'Vehicle Speed',
      value: speed,
      icon: DashboardSquare01Icon,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/8',
    },
    {
      label: 'Last GPS Update',
      value: timeAgo(lastUpdated),
      icon: Wifi01Icon,
      color: 'text-teal-500',
      bg: 'bg-teal-500/8',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <motion.div
            key={kpi.label}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card className={`p-3.5 ${kpi.bg} border border-zinc-200/60 dark:border-zinc-800/60 rounded-xl shadow-sm space-y-1`}>
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider">{kpi.label}</span>
                <Icon size={14} className={kpi.color} />
              </div>
              <motion.p
                key={String(kpi.value)}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                className="text-lg font-black text-zinc-900 dark:text-white truncate"
              >
                {typeof kpi.value === 'string' || typeof kpi.value === 'number' ? String(kpi.value) : '--'}
              </motion.p>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};
