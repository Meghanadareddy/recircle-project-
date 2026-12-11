import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CleanIcon,
  GiftIcon,
  CheckmarkCircle01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
} from 'hugeicons-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface CategoryDetailsDialogProps {
  category: any | null;
  onClose: () => void;
}

export const CategoryDetailsDialog: React.FC<CategoryDetailsDialogProps> = ({ category, onClose }) => {
  const navigate = useNavigate();

  if (!category) return null;

  const rewardRate = category.reward_points_per_kg || 120;
  const acceptedList = category.accepted_items
    ? category.accepted_items.split(',')
    : ['PET Bottles', 'Food Containers', 'Clean Packaging', 'Water Bottles'];

  const rejectedList = [
    'Contaminated with Food Waste',
    'Hazardous Chemical Containers',
    'Mixed Unsorted Materials',
  ];

  return (
    <Dialog open={!!category} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[540px] p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-900 dark:text-white space-y-4">
        {/* Header */}
        <DialogHeader className="space-y-1 text-left border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500">
                <CleanIcon size={20} />
              </div>
              <DialogTitle className="text-xl font-black text-zinc-900 dark:text-white">
                {category.name}
              </DialogTitle>
            </div>

            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-mono text-xs font-bold">
              <GiftIcon size={12} className="mr-1 inline-block" />
              {rewardRate} PTS/KG
            </Badge>
          </div>
          <DialogDescription className="text-xs text-zinc-500 dark:text-zinc-400">
            Category Code #{category.id} • Certified Industrial Processing Matrix
          </DialogDescription>
        </DialogHeader>

        {/* Category Information */}
        <div className="space-y-4 text-xs">
          <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {category.description || 'Verified industrial and household recyclable material accepted at processing hubs across certified facilities.'}
          </p>

          {/* Accepted vs Rejected Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Accepted Items Box */}
            <div className="p-3 rounded-md bg-emerald-500/5 border border-emerald-500/20 space-y-1.5">
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase font-mono flex items-center">
                <CheckmarkCircle01Icon size={12} className="mr-1" />
                Accepted Items
              </span>
              <ul className="space-y-1 text-[11px] text-zinc-700 dark:text-zinc-300">
                {acceptedList.map((item: string, idx: number) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-emerald-500 mr-1.5">•</span>
                    <span>{item.trim()}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rejected Items Box */}
            <div className="p-3 rounded-md bg-red-500/5 border border-red-500/20 space-y-1.5">
              <span className="text-[11px] font-bold text-red-600 dark:text-red-400 uppercase font-mono flex items-center">
                <Cancel01Icon size={12} className="mr-1" />
                Rejected Items
              </span>
              <ul className="space-y-1 text-[11px] text-zinc-700 dark:text-zinc-300">
                {rejectedList.map((item, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-red-500 mr-1.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Environmental Impact Telemetry */}
          <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-[10px] font-bold text-zinc-400 font-mono uppercase tracking-wider block">
              Environmental Impact Metrics per 100 KG
            </span>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">1,280 KG</span>
                <p className="text-[10px] text-zinc-500">CO₂ Avoided</p>
              </div>

              <div className="space-y-0.5">
                <span className="text-xs font-bold text-teal-600 dark:text-teal-400 font-mono">1.4 Trees</span>
                <p className="text-[10px] text-zinc-500">Forest Impact</p>
              </div>

              <div className="space-y-0.5">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono">380 kWh</span>
                <p className="text-[10px] text-zinc-500">Energy Preserved</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dialog Actions */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
          <Button
            size="sm"
            variant="outline"
            onClick={onClose}
            className="w-1/3 border-zinc-300 dark:border-zinc-700 text-xs font-semibold"
          >
            Close
          </Button>

          <Button
            size="sm"
            onClick={() => {
              onClose();
              navigate('/waste');
            }}
            className="w-2/3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
            rightIcon={<ArrowRight01Icon size={14} />}
          >
            Upload This Category
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
