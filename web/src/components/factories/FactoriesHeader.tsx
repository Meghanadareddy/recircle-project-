import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight01Icon, FactoryIcon, ShieldKeyIcon, SparklesIcon } from 'hugeicons-react';
import { Badge } from '../ui/badge';

interface FactoriesHeaderProps {
  totalFactories?: number;
}

export const FactoriesHeader: React.FC<FactoriesHeaderProps> = ({ totalFactories = 0 }) => {
  return (
    <div className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
        <Link to="/dashboard" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-400" />
        <span className="text-zinc-900 dark:text-white font-bold">
          Factory Discovery
        </span>
      </nav>

      {/* Hero Headline & Subtitle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
              <ShieldKeyIcon size={12} className="mr-1 inline" /> VERIFIED RECYCLING NETWORK
            </Badge>
            <Badge variant="outline" className="text-[10px] font-mono border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/5">
              <SparklesIcon size={12} className="mr-1 inline" /> AI MATCHMAKING
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-zinc-900 dark:text-white tracking-tight">
            Find Recycling Factories Near You
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Discover verified industrial processing facilities based on location proximity, accepted material categories, ratings, pickup availability, and environmental impact.
          </p>
        </div>

        {/* Total Stats Pill */}
        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0 text-right space-y-0.5">
          <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center justify-end gap-1">
            <FactoryIcon size={12} className="text-emerald-500" /> Active Facilities
          </span>
          <p className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
            {totalFactories.toLocaleString()} <span className="text-xs font-normal text-zinc-500">Centers</span>
          </p>
        </div>
      </div>
    </div>
  );
};
