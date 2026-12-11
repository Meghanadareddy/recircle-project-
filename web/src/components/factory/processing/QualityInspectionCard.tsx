import React from 'react';
import { Card } from '../../ui/card';
import { ShieldKeyIcon } from 'hugeicons-react';
import { Badge } from '../../ui/badge';

interface QualityInspectionCardProps {
  pickup?: any;
}

export const QualityInspectionCard: React.FC<QualityInspectionCardProps> = ({ pickup }) => {
  const categoryName = pickup?.listing?.category_name || pickup?.category || "Recyclable";
  const weight = pickup?.listing?.quantity_kg || pickup?.estimated_weight || 0;

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <ShieldKeyIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Factory Quality & Purity Inspection
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <span className="text-[10px] text-zinc-400 uppercase block font-bold">Category Stream</span>
          <span className="font-bold text-emerald-500 text-xs">{categoryName}</span>
        </div>

        <div>
          <span className="text-[10px] text-zinc-400 uppercase block font-bold">Batch Weight</span>
          <Badge variant="outline" className="text-[9px] border-emerald-500/40 text-emerald-500 font-bold">
            {weight} KG Verified
          </Badge>
        </div>
      </div>
    </Card>
  );
};
