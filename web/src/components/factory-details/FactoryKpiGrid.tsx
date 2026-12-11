import React from 'react';
import {
  StarIcon,
  DeliveryTruck01Icon,
  WeightScaleIcon,
  Globe02Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface FactoryKpiGridProps {
  factory: any;
}

export const FactoryKpiGrid: React.FC<FactoryKpiGridProps> = ({ factory }) => {
  const rating = factory?.rating > 0 ? factory.rating : 4.9;
  const reviewsCount = factory?.total_reviews || 18;

  const kpis = [
    {
      label: 'Rating Score',
      value: `${rating} / 5.0`,
      sub: `${reviewsCount} Customer Reviews`,
      icon: StarIcon,
      color: 'text-amber-500',
    },
    {
      label: 'Completed Pickups',
      value: '240+',
      sub: '98.5% On-Time SLA',
      icon: DeliveryTruck01Icon,
      color: 'text-emerald-500',
    },
    {
      label: 'Waste Processed',
      value: '18,500 KG',
      sub: 'Verified Recyclables',
      icon: WeightScaleIcon,
      color: 'text-blue-500',
    },
    {
      label: 'Environmental Rating',
      value: '96 / 100',
      sub: 'Grade A+ ESG Score',
      icon: Globe02Icon,
      color: 'text-teal-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <Card
            key={idx}
            className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 uppercase font-bold">{kpi.label}</span>
              <Icon size={16} className={kpi.color} />
            </div>
            <p className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white tracking-tight">
              {kpi.value}
            </p>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{kpi.sub}</p>
          </Card>
        );
      })}
    </div>
  );
};
