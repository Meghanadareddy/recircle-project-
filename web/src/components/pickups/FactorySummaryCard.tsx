import React from 'react';
import { FactoryIcon, ShieldKeyIcon } from 'hugeicons-react';

interface FactorySummaryCardProps {
  factory: any;
}

export const FactorySummaryCard: React.FC<FactorySummaryCardProps> = ({ factory }) => {
  if (!factory) return null;

  const name = factory.name || factory.factory_name || 'Verified Processing Partner';
  const location = factory.city 
    ? `${factory.city}${factory.state ? `, ${factory.state}` : ''}`
    : (factory.address || 'Verified Center');

  return (
    <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between font-mono text-xs">
      <div className="flex items-center space-x-2.5 min-w-0">
        <div className="w-8 h-8 rounded bg-zinc-200 dark:bg-zinc-800 text-emerald-500 flex items-center justify-center shrink-0">
          {factory.logo_url ? (
            <img src={factory.logo_url} alt={name} className="w-full h-full object-cover rounded" />
          ) : (
            <FactoryIcon size={16} />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center space-x-1">
            <h4 className="font-bold text-zinc-900 dark:text-white truncate text-xs">{name}</h4>
            <ShieldKeyIcon size={12} className="text-emerald-500 shrink-0" />
          </div>
          <span className="text-[10px] text-zinc-400 truncate block">
            {location}
          </span>
        </div>
      </div>

      <div className="text-right shrink-0">
        <span className="text-[10px] text-emerald-500 font-bold block">VERIFIED FACTORY</span>
        <span className="text-[10px] text-zinc-500 block">Direct Recycling Partner</span>
      </div>
    </div>
  );
};
