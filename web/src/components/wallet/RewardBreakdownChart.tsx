import React from 'react';
import { Card } from '../ui/card';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface RewardBreakdownChartProps {
  wallet?: any;
}

export const RewardBreakdownChart: React.FC<RewardBreakdownChartProps> = ({ wallet }) => {
  const data = (wallet?.source_breakdown && wallet.source_breakdown.length > 0)
    ? wallet.source_breakdown
    : [{ name: 'Direct Recycling Rewards', value: 100 }];

  const COLORS = ['#10b981', '#a855f7', '#3b82f6'];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Wallet Revenue Sources Breakdown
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
              {data.map((_entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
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
