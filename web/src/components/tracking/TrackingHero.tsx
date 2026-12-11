import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight01Icon, Clock01Icon } from 'hugeicons-react';
import { Badge } from '../ui/badge';
import { ConnectionIndicator } from './ConnectionIndicator';
import type { ConnectionState } from '../../hooks/useTracking';

interface TrackingHeroProps {
  pickup: any;
  eta: string;
  connectionState: ConnectionState;
}

export const TrackingHero: React.FC<TrackingHeroProps> = ({
  pickup,
  eta,
  connectionState,
}) => {
  const rawId = pickup?.id;
  const pickupIdStr = typeof rawId === 'number' || typeof rawId === 'string' ? String(rawId) : '101';
  const statusStr = typeof pickup?.status === 'string' ? pickup.status.toUpperCase() : 'IN_TRANSIT';
  const etaStr = typeof eta === 'string' ? eta : '--';

  return (
    <div className="p-4 sm:p-5 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border border-zinc-800 text-white rounded-xl shadow-xl relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/8 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
        {/* Left: Title + Breadcrumbs */}
        <div className="space-y-1.5">
          <nav className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-500">
            <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">Dashboard</Link>
            <ArrowRight01Icon size={10} className="text-zinc-600" />
            <Link to="/requests" className="hover:text-emerald-400 transition-colors">Pickups</Link>
            <ArrowRight01Icon size={10} className="text-zinc-600" />
            <span className="text-zinc-300 font-bold">#{pickupIdStr} Tracking</span>
          </nav>

          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-xl font-black text-white font-mono tracking-tight">
              PICKUP #{pickupIdStr} — LIVE TRACKING
            </h1>
            <Badge className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold font-mono">
              {statusStr}
            </Badge>
            <ConnectionIndicator state={connectionState} />
          </div>
        </div>

        {/* Right: ETA */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5">
            <Clock01Icon size={14} className="text-amber-400" />
            <span className="text-amber-400 font-bold font-mono text-xs">ETA: {etaStr}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
