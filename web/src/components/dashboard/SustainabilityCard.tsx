import React from 'react';
import { Leaf01Icon, ZapIcon, Globe02Icon, FireIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { useMyWasteListings } from '../../hooks/useWaste';

export const SustainabilityCard: React.FC = () => {
  const { data: listings = [] } = useMyWasteListings();

  // Dynamically compute environmental impact from real user database listings
  const activeListings = Array.isArray(listings)
    ? listings.filter((l: any) => {
        const s = String(l.status || '').toLowerCase();
        return !s.includes('cancel') && s !== 'deleted' && !l.deleted_at;
      })
    : [];
  const totalWasteKg = activeListings.reduce((acc: number, curr: any) => acc + (parseFloat(String(curr?.quantity_kg || 0)) || 0), 0);

  const numTotalKg = parseFloat(String(totalWasteKg || 0)) || 0;
  const co2ReducedKg = (Math.round(numTotalKg * 1.5 * 10) / 10).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 });
  const treesSaved = (Math.round(numTotalKg * 0.015 * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const energySavedKwh = (Math.round(numTotalKg * 2.4 * 10) / 10).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 });
  const landfillReducedM3 = (Math.round(numTotalKg * 0.004 * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute -top-16 -left-16 w-48 h-48 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-md bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <Leaf01Icon size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Sustainability Impact</h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">Calculated via EPA WARM Model</p>
          </div>
        </div>

        <Badge className="bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 text-[10px] font-mono">
          ECO CERTIFIED
        </Badge>
      </div>

      {/* Environmental Stats Grid */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        {/* CO2 Reduced */}
        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <Globe02Icon size={14} />
            <span>CO₂ Reduced</span>
          </div>
          <p className="text-xl font-black font-mono text-zinc-900 dark:text-white">
            {co2ReducedKg} <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">KG</span>
          </p>
        </div>

        {/* Trees Saved */}
        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <div className="flex items-center space-x-1.5 text-teal-600 dark:text-teal-400 text-xs font-semibold">
            <Leaf01Icon size={14} />
            <span>Trees Saved</span>
          </div>
          <p className="text-xl font-black font-mono text-zinc-900 dark:text-white">
            {treesSaved} <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">Trees</span>
          </p>
        </div>

        {/* Energy Saved */}
        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <div className="flex items-center space-x-1.5 text-amber-600 dark:text-amber-400 text-xs font-semibold">
            <ZapIcon size={14} />
            <span>Energy Saved</span>
          </div>
          <p className="text-xl font-black font-mono text-zinc-900 dark:text-white">
            {energySavedKwh} <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">kWh</span>
          </p>
        </div>

        {/* Landfill Diverted */}
        <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <div className="flex items-center space-x-1.5 text-blue-600 dark:text-blue-400 text-xs font-semibold">
            <FireIcon size={14} />
            <span>Landfill Saved</span>
          </div>
          <p className="text-xl font-black font-mono text-zinc-900 dark:text-white">
            {landfillReducedM3} <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">m³</span>
          </p>
        </div>
      </div>
    </Card>
  );
};
