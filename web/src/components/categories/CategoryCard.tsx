import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  CleanIcon,
  GiftIcon,
  Clock01Icon,
  Leaf01Icon,
  ArrowRight01Icon,
  InformationCircleIcon,
  Tick02Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface CategoryCardProps {
  category: any;
  onSelectDetails: (cat: any) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, onSelectDetails }) => {
  const navigate = useNavigate();

  const rewardRate = category.reward_points_per_kg || 120;
  const acceptedItems = category.accepted_items
    ? category.accepted_items.split(',')
    : ['PET Bottles', 'Containers', 'Packaging', 'Bottles'];

  return (
    <motion.div whileHover={{ y: -3 }} className="h-full">
      <Card className="h-full p-4 sm:p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-4 group">
        <div className="space-y-3">
          {/* Header Row: Icon, ID & Points Badge */}
          <div className="flex items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800/60 pb-2.5">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300 shrink-0">
                <CleanIcon size={20} />
              </div>
              <span className="text-[10px] sm:text-[11px] text-zinc-400 font-mono font-bold">ID #{category.id}</span>
            </div>

            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-mono text-[11px] font-bold shrink-0">
              <GiftIcon size={12} className="mr-1 inline-block" />
              {rewardRate} PTS/KG
            </Badge>
          </div>

          {/* Full Category Name (NoTruncate / No word-breaking truncation) */}
          <h3 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug tracking-tight">
            {category.name}
          </h3>

          {/* Description */}
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-2">
            {category.description || 'Verified industrial and household recyclable material accepted at processing hubs.'}
          </p>

          {/* Accepted Items Badges */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] uppercase font-mono font-bold text-zinc-400 tracking-wider">
              Accepted Materials:
            </span>
            <div className="flex flex-wrap gap-1">
              {acceptedItems.slice(0, 4).map((item: string, idx: number) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px] font-medium flex items-center max-w-full truncate"
                >
                  <Tick02Icon size={10} className="mr-1 text-emerald-500 shrink-0" />
                  <span className="truncate">{item.trim()}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Metrics & Popularity Progress */}
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
              <span className="flex items-center shrink-0">
                <Clock01Icon size={12} className="mr-1 text-emerald-500 shrink-0" />
                Proc. Time: ~24 hrs
              </span>
              <span className="flex items-center text-teal-600 dark:text-teal-400 font-bold shrink-0">
                <Leaf01Icon size={12} className="mr-1 shrink-0" />
                ~12.8 KG CO₂ Saved
              </span>
            </div>

            {/* Popularity Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                <span>Demand Index</span>
                <span className="font-bold text-emerald-500">87%</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[87%]" />
              </div>
            </div>
          </div>
        </div>

        {/* Card Actions Footer */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
          <Button
            size="xs"
            variant="outline"
            onClick={() => onSelectDetails(category)}
            className="flex-1 text-xs border-zinc-300 dark:border-zinc-700"
            leftIcon={<InformationCircleIcon size={14} />}
          >
            Details
          </Button>

          <Button
            size="xs"
            onClick={() => navigate('/app/recycling/create-listing')}
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs"
            rightIcon={<ArrowRight01Icon size={14} />}
          >
            Upload
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};
