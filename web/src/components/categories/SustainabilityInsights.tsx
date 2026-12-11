import React from 'react';
import { Leaf01Icon, Globe02Icon, ZapIcon } from 'hugeicons-react';
import { Card } from '../ui/card';

export const SustainabilityInsights: React.FC = () => {
  const insights = [
    { title: '1 KG Plastic', desc: 'Prevents 5.8 KG CO₂ emissions & conserves 2.5L crude oil.', icon: <Leaf01Icon size={18} className="text-emerald-500" /> },
    { title: '100 KG Paper', desc: 'Saves 1.7 full-grown trees and 2,600 liters of water.', icon: <Globe02Icon size={18} className="text-teal-500" /> },
    { title: '1 KG Aluminum', desc: 'Saves 95% of energy required to mine raw bauxite ore.', icon: <ZapIcon size={18} className="text-amber-500" /> },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800/80 pb-2.5">
        <Leaf01Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight uppercase font-mono">
          Environmental Impact Formulas
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
        {insights.map((item, idx) => (
          <div key={idx} className="p-3.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
            <div className="flex items-center space-x-2">
              {item.icon}
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white font-mono">{item.title}</h4>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};
