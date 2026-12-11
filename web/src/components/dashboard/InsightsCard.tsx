import React from 'react';
import { SparklesIcon, Idea01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

export const InsightsCard: React.FC = () => {
  const insights = [
    {
      title: 'Bonus Reward Target Available',
      desc: 'Submit 50 KG of metal waste this week to earn a 20% bonus points multiplier.',
      badge: '20% BONUS',
      badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    },
    {
      title: 'Nearby Factory High Operational Demand',
      desc: 'EcoPlast Processing Hub is currently offering 1.5x payout rate for HDPE plastics.',
      badge: 'HIGH DEMAND',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    },
    {
      title: 'Sustainability Milestone Reached',
      desc: 'Your monthly recycling increased by 18.4% compared to last month. You saved 14 trees!',
      badge: 'MILESTONE',
      badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-2.5">
        <div className="flex items-center space-x-2">
          <SparklesIcon size={18} className="text-amber-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            AI Eco-Insights & Recommendations
          </h3>
        </div>
        <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-500 text-[10px] font-mono">
          SMART RECOM
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
        {insights.map((item, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 text-left"
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-sm border ${item.badgeColor}`}>
                {item.badge}
              </span>
              <Idea01Icon size={14} className="text-zinc-400" />
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">
                {item.title}
              </h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
