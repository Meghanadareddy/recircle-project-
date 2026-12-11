import React from 'react';
import { Card } from '../../ui/card';
import { PackageIcon } from 'hugeicons-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface WasteDistributionChartProps {
  analytics?: any;
}

const COLOR_MAP: Record<string, string> = {
  Plastics: '#10b981',
  Plastic: '#10b981',
  Paper: '#3b82f6',
  Metals: '#a855f7',
  Glass: '#f59e0b',
  'E-Waste': '#ef4444',
};

export const WasteDistributionChart: React.FC<WasteDistributionChartProps> = ({ analytics }) => {
  const categoryDist = analytics?.category_distribution || {};

  const rawEntries = Object.entries(categoryDist).map(([name, val]) => ({
    name,
    value: Number(val) || 0,
    color: COLOR_MAP[name] || '#10b981',
  })).filter((e) => e.value > 0);

  const data = rawEntries.length > 0 ? rawEntries : [
    { name: 'Plastics', value: Number(analytics?.total_waste) || 50, color: '#10b981' }
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <PackageIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Recyclable Material Category Distribution
        </h3>
      </div>

      <div className="h-64 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '4px', color: '#fff', fontSize: '11px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
