import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight01Icon, DeliveryTruck01Icon, ShieldKeyIcon, SparklesIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

interface PickupHeroProps {
  totalPickups?: number;
}

export const PickupHero: React.FC<PickupHeroProps> = ({ totalPickups = 0 }) => {
  return (
    <div className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-6 font-sans">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
        <Link to="/dashboard" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-400" />
        <span className="text-zinc-900 dark:text-white font-bold">
          Pickup Operations Center
        </span>
      </nav>

      {/* Hero Headline & Subtitle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
              <ShieldKeyIcon size={12} className="mr-1 inline" /> REAL-TIME LOGISTICS CONTROL
            </Badge>
            <Badge variant="outline" className="text-[10px] font-mono border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/5">
              <SparklesIcon size={12} className="mr-1 inline" /> AUTOMATED DISPATCH
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-zinc-900 dark:text-white tracking-tight">
            Pickup Operations Center
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Monitor every recycling request, track live pickup progress, follow processing milestones, and manage your sustainability journey from one unified workspace.
          </p>
        </div>

        {/* Total Stats Pill */}
        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0 text-right space-y-0.5 font-mono">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center justify-end gap-1">
            <DeliveryTruck01Icon size={12} className="text-emerald-500" /> Total Requests
          </span>
          <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">
            {totalPickups.toLocaleString()} <span className="text-xs font-normal text-zinc-500">Pickups</span>
          </p>
        </div>
      </div>
    </div>
  );
};
