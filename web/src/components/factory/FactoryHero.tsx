import React from 'react';
import { Link } from 'react-router-dom';
import {
  FactoryIcon,
  ShieldKeyIcon,
  ArrowRight01Icon,
  Activity01Icon,
  CheckmarkCircle02Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { useAuthStore } from '../../store/authStore';

interface FactoryHeroProps {
  analytics: any;
}

export const FactoryHero: React.FC<FactoryHeroProps> = ({ analytics }) => {
  const { user } = useAuthStore();
  const u = user as any;
  const factoryTitle = u?.factory_name || analytics?.factory_name || user?.name || "Recycling Operations Center";
  const city = u?.city || (user as any)?.city || "Local Hub";
  const isVerified = user?.is_verified ?? true;
  const revenue = analytics?.revenue ?? 0;
  const activePickups = analytics?.active_pickups ?? 0;

  return (
    <Card className="p-6 bg-gradient-to-r from-emerald-950 via-zinc-950 to-zinc-900 border border-emerald-900/40 text-white rounded-md shadow-xl space-y-4 font-sans relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/factory/overview" className="hover:text-emerald-400 transition-colors">
          Platform
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">Factory Operations Control Room</span>
      </nav>

      {/* Hero Body */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 font-mono">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
            <FactoryIcon size={32} />
          </div>

          <div className="space-y-1">
            <div className="flex items-center space-x-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white">{factoryTitle}</h1>
              {isVerified ? (
                <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                  <ShieldKeyIcon size={10} className="mr-0.5" /> ISO-14001 VERIFIED
                </Badge>
              ) : (
                <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-bold">
                  PENDING VERIFICATION
                </Badge>
              )}
            </div>
            <p className="text-xs text-zinc-400">
              Location: {city} • Active Requests: {activePickups} • System Telemetry: Live
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-right min-w-[180px]">
          <span className="text-[10px] text-emerald-400 uppercase font-bold block flex items-center justify-end">
            <Activity01Icon size={12} className="mr-1 animate-pulse" /> Live Daily Revenue
          </span>
          <span className="text-xl font-black text-white">₹{revenue.toLocaleString()}</span>
          <span className="text-[9px] text-emerald-400/80 block flex items-center justify-end mt-0.5">
            <CheckmarkCircle02Icon size={10} className="mr-1" /> Realtime Sync
          </span>
        </div>
      </div>
    </Card>
  );
};
