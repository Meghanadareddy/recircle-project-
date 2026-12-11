import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { GiftIcon, ArrowRight01Icon, SparklesIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface CategoryCarouselProps {
  categories: any[];
}

export const CategoryCarousel: React.FC<CategoryCarouselProps> = ({ categories }) => {
  const navigate = useNavigate();

  const featured = categories.slice(0, 4);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <SparklesIcon size={18} className="text-amber-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight uppercase font-mono">
            High Demand Recyclable Batches
          </h3>
        </div>
        <span className="text-[11px] text-zinc-400 font-mono">1.5x Reward Multiplier Active</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {featured.map((cat, idx) => (
          <motion.div
            key={cat.id || idx}
            whileHover={{ y: -3 }}
            className="group cursor-pointer"
            onClick={() => navigate('/waste')}
          >
            <Card className="p-4 bg-gradient-to-br from-zinc-900 to-zinc-950 text-white border border-zinc-800 rounded-md shadow-md space-y-3 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-28 h-28 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />

              <div className="flex items-center justify-between">
                <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono text-[10px]">
                  HIGH REWARD
                </Badge>
                <div className="flex items-center space-x-1 text-amber-400 font-mono text-xs font-bold">
                  <GiftIcon size={12} />
                  <span>{cat.reward_points_per_kg || 150} PTS/KG</span>
                </div>
              </div>

              <div>
                <h4 className="text-base font-extrabold text-white group-hover:text-emerald-400 transition-colors">
                  {cat.name}
                </h4>
                <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">
                  {cat.description || 'High-purity recyclable batch accepted by certified factories.'}
                </p>
              </div>

              <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                <span>CO₂ Saved: ~12.8 KG</span>
                <span className="text-emerald-400 font-bold group-hover:underline flex items-center">
                  Upload <ArrowRight01Icon size={12} className="ml-0.5" />
                </span>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
