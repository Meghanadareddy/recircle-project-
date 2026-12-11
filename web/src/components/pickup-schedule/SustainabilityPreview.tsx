import React from 'react';
import { Leaf01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

export const SustainabilityPreview: React.FC = () => {
  return (
    <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-2 font-mono text-xs">
      <div className="flex items-center space-x-2 text-emerald-500 font-bold">
        <Leaf01Icon size={16} />
        <span>Estimated Environmental Offset</span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-zinc-100 dark:border-zinc-800">
        <div>
          <span className="text-[9px] text-zinc-400 block uppercase">Net Carbon Saved</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">-45 KG CO2</span>
        </div>
        <div>
          <span className="text-[9px] text-zinc-400 block uppercase">Trees Preserved</span>
          <span className="font-bold text-teal-600 dark:text-teal-400">+2 Trees</span>
        </div>
      </div>
    </Card>
  );
};
