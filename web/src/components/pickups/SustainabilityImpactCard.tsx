import React from 'react';
import { Leaf01Icon } from 'hugeicons-react';

interface SustainabilityImpactCardProps {
  weightKg?: number;
}

export const SustainabilityImpactCard: React.FC<SustainabilityImpactCardProps> = ({
  weightKg = 25,
}) => {
  const co2Saved = Math.round(weightKg * 1.8);
  const treesSaved = Math.max(1, Math.round(weightKg / 25));

  return (
    <div className="p-3 rounded-md bg-emerald-500/5 dark:bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-between font-mono text-xs">
      <div className="flex items-center space-x-2">
        <Leaf01Icon size={16} className="text-emerald-500" />
        <span className="text-zinc-700 dark:text-zinc-300 font-medium">Environmental Impact</span>
      </div>

      <div className="flex items-center space-x-3 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
        <span>-{co2Saved} kg CO2</span>
        <span>•</span>
        <span>+{treesSaved} {treesSaved === 1 ? 'Tree' : 'Trees'} Saved</span>
      </div>
    </div>
  );
};
