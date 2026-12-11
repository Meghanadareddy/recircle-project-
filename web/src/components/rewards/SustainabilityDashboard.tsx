import React from 'react';
import { Leaf01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface SustainabilityDashboardProps {
  analytics?: any;
  listings?: any[];
}

export const SustainabilityDashboard: React.FC<SustainabilityDashboardProps> = ({ analytics, listings = [] }) => {
  const activeListings = Array.isArray(listings) ? listings.filter((l: any) => !String(l.status || '').toLowerCase().includes('cancel') && !l.deleted_at) : [];
  const totalWasteKg = activeListings.reduce((acc: number, curr: any) => acc + (parseFloat(String(curr?.quantity_kg || 0)) || 0), 0);

  const co2 = analytics?.co2_saved ?? Math.round(totalWasteKg * 1.5 * 10) / 10;
  const trees = analytics?.trees_saved ?? Math.round(totalWasteKg * 0.015 * 100) / 100;
  const plasticKg = analytics?.plastic_recycled ?? Math.round(totalWasteKg * 10) / 10;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Leaf01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            ESG Sustainability & Environmental Impact
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 space-y-1">
          <span className="text-[10px] uppercase font-bold text-zinc-400 block">Carbon Footprint Offset</span>
          <h4 className="text-xl font-black">-{co2} KG CO2</h4>
          <p className="text-[10px]">Net Greenhouse Gas Reduction</p>
        </div>

        <div className="p-3.5 rounded bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 space-y-1">
          <span className="text-[10px] uppercase font-bold text-zinc-400 block">Forest Preservation</span>
          <h4 className="text-xl font-black">+{trees} Trees Saved</h4>
          <p className="text-[10px]">Equivalent Timber Saved</p>
        </div>

        <div className="p-3.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 space-y-1">
          <span className="text-[10px] uppercase font-bold text-zinc-400 block">Landfill Diversion</span>
          <h4 className="text-xl font-black">{plasticKg} KG Recycled</h4>
          <p className="text-[10px]">Diverted to Certified Hubs</p>
        </div>
      </div>
    </Card>
  );
};
