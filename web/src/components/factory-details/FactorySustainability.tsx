import React from 'react';
import { Leaf01Icon, Globe02Icon, FireIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface FactorySustainabilityProps {
  factory?: any;
}

export const FactorySustainability: React.FC<FactorySustainabilityProps> = () => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Leaf01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            ESG & Environmental Impact Metrics
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
          GRADE A+ CIRCULAR ECONOMY
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
        {/* CO2 Offset */}
        <div className="p-4 rounded-md bg-emerald-500/5 dark:bg-emerald-950/30 border border-emerald-500/20 space-y-1">
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase flex items-center gap-1">
            <Globe02Icon size={12} /> Net Carbon Offset
          </span>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">27,750 KG</p>
          <p className="text-[10px] text-zinc-500">Equivalent to removing 12 cars from roads yearly</p>
        </div>

        {/* Trees Saved */}
        <div className="p-4 rounded-md bg-teal-500/5 dark:bg-teal-950/30 border border-teal-500/20 space-y-1">
          <span className="text-[10px] text-teal-600 dark:text-teal-400 font-bold uppercase flex items-center gap-1">
            <Leaf01Icon size={12} /> Trees Saved
          </span>
          <p className="text-2xl font-black text-teal-600 dark:text-teal-400">278 Trees</p>
          <p className="text-[10px] text-zinc-500">Calculated via EPA recycled pulp formulas</p>
        </div>

        {/* Landfill Diverted */}
        <div className="p-4 rounded-md bg-blue-500/5 dark:bg-blue-950/30 border border-blue-500/20 space-y-1">
          <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase flex items-center gap-1">
            <FireIcon size={12} /> Landfill Volume Saved
          </span>
          <p className="text-2xl font-black text-blue-600 dark:text-blue-400">74 m³ Space</p>
          <p className="text-[10px] text-zinc-500">Diverted from municipal landfills</p>
        </div>
      </div>
    </Card>
  );
};
