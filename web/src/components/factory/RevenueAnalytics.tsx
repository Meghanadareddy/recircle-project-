import React from 'react';
import { Card } from '../ui/card';
import { Coins01Icon } from 'hugeicons-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface RevenueAnalyticsProps {
  analytics?: any;
}

export const RevenueAnalytics: React.FC<RevenueAnalyticsProps> = ({ analytics }) => {
  const currentRevenue = Number(analytics?.revenue ?? analytics?.total_payouts ?? 0);

  const data = analytics?.revenue_trend || [
    { day: 'Mon', revenue: 0, payouts: 0 },
    { day: 'Tue', revenue: currentRevenue, payouts: Math.round(currentRevenue * 0.4) },
    { day: 'Wed', revenue: 0, payouts: 0 },
    { day: 'Thu', revenue: 0, payouts: 0 },
    { day: 'Fri', revenue: 0, payouts: 0 },
    { day: 'Sat', revenue: 0, payouts: 0 },
    { day: 'Sun', revenue: 0, payouts: 0 },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Coins01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Financial & Revenue Stream Analytics
          </h3>
        </div>
        <span className="text-[10px] text-emerald-500 font-bold">₹{currentRevenue.toLocaleString()} Revenue</span>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="day" stroke="#71717a" fontSize={11} tickLine={false} />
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
            <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
