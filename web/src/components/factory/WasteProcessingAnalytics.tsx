import React from 'react';
import { Card } from '../ui/card';
import { FactoryIcon } from 'hugeicons-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WasteProcessingAnalyticsProps {
  analytics?: any;
}

export const WasteProcessingAnalytics: React.FC<WasteProcessingAnalyticsProps> = ({ analytics }) => {
  const categoryDist = analytics?.category_distribution || {};
  const categoriesList = ['Plastics', 'Paper', 'Metals', 'Glass', 'E-Waste'];

  const chartData = categoriesList.map((catName) => {
    let val: any = 0;
    if (catName === 'Plastics') {
      val = categoryDist['Plastic'] ?? categoryDist['Plastics'] ?? analytics?.total_waste ?? 50;
    } else {
      val = categoryDist[catName] ?? categoryDist[catName.toLowerCase()] ?? 0;
    }
    return {
      category: catName,
      kg: Number(val) || 0,
    };
  });

  const totalKg = chartData.reduce((acc, curr) => acc + curr.kg, 0);

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <FactoryIcon size={18} className="text-blue-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Waste Volume Processing by Category (KG)
          </h3>
        </div>
        <span className="text-[10px] text-blue-500 font-bold">Total: {totalKg.toLocaleString()} KG</span>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="category" stroke="#71717a" fontSize={11} tickLine={false} />
            <YAxis stroke="#71717a" fontSize={11} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#18181b',
                borderColor: '#3f3f46',
                color: '#ffffff',
                borderRadius: '6px',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="kg" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
