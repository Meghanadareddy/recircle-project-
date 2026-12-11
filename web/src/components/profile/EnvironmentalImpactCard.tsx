import React, { useMemo } from 'react';
import { Card } from '../ui/card';
import { Leaf01Icon } from 'hugeicons-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface EnvironmentalImpactCardProps {
  listings?: any[];
}

export const EnvironmentalImpactCard: React.FC<EnvironmentalImpactCardProps> = ({ listings = [] }) => {
  const data = useMemo(() => {
    const counts: { [key: string]: number } = {};
    let totalKg = 0;

    const activeListings = Array.isArray(listings) ? listings.filter((l: any) => !String(l.status || '').toLowerCase().includes('cancel') && !l.deleted_at) : [];

    activeListings.forEach((item: any) => {
      const catName = item.category?.name || 'Plastic';
      const kg = parseFloat(String(item?.quantity_kg || 0)) || 0;
      counts[catName] = (counts[catName] || 0) + kg;
      totalKg += kg;
    });

    if (totalKg === 0) {
      return [{ name: 'No Recycled Material', value: 100 }];
    }

    return Object.keys(counts).map((catKey) => ({
      name: `${catKey} (${counts[catKey].toFixed(1)} kg)`,
      value: Math.round(((counts[catKey] || 0) / totalKg) * 100),
    }));
  }, [listings]);

  const COLORS = ['#10b981', '#3b82f6', '#a855f7', '#f59e0b'];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Leaf01Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Environmental Impact & Recycling Breakdown
        </h3>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              cursor={false}
              contentStyle={{
                backgroundColor: '#18181b',
                borderColor: '#3f3f46',
                color: '#ffffff',
                borderRadius: '6px',
                fontSize: '12px',
              }}
            />
            <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '11px' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
