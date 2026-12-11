import React from 'react';
import { Card } from '../../ui/card';
import { PackageIcon, ShieldKeyIcon } from 'hugeicons-react';
import { Badge } from '../../ui/badge';

interface WasteInformationCardProps {
  listing: any;
}

export const WasteInformationCard: React.FC<WasteInformationCardProps> = ({ listing }) => {
  const category = listing?.category_name || 'Plastic (PET/HDPE)';
  const weight = listing?.estimated_weight || listing?.weight || 25;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <PackageIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Recyclable Material Inspection Specs
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Material Category</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs">{category}</p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Total Net Weight</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs">{weight} KG</p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Packaging Condition</span>
          <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-500">
            BALED & BUNDLED
          </Badge>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Recyclability Score</span>
          <p className="font-bold text-emerald-500 text-xs flex items-center">
            <ShieldKeyIcon size={12} className="mr-1 inline" /> 98% Grade A Standard
          </p>
        </div>
      </div>
    </Card>
  );
};
