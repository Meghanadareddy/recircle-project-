import React from 'react';
import { Card } from '../ui/card';
import { Coins01Icon } from 'hugeicons-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface RevenueDashboardProps {
  data: any;
}

export const RevenueDashboard: React.FC<RevenueDashboardProps> = ({ data }) => {
  const currentVolume = Number(data?.total_revenue ?? data?.revenue ?? 750);
  const chartData = data?.financial_trend || data?.revenue_trend || [
    { month: 'Mon', volume: 0 },
    { month: 'Tue', volume: currentVolume },
    { month: 'Wed', volume: 0 },
    { month: 'Thu', volume: 0 },
    { month: 'Fri', volume: 0 },
    { month: 'Sat', volume: 0 },
    { month: 'Sun', volume: 0 },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Coins01Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Global Platform Financial Volume Growth
        </h3>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="adminRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" stroke="#71717a" fontSize={10} tickLine={false} />
            <YAxis stroke="#71717a" fontSize={10} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '4px', color: '#fff', fontSize: '11px' }}
            />
            <Area type="monotone" dataKey="volume" stroke="#10b981" fillOpacity={1} fill="url(#adminRevenueGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
