import React, { useMemo } from 'react';
import { Card } from '../ui/card';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface MonthlyTrendChartProps {
  analytics?: any;
  listings?: any[];
}

export const MonthlyTrendChart: React.FC<MonthlyTrendChartProps> = ({ analytics, listings = [] }) => {
  const data = useMemo(() => {
    if (analytics?.monthly_trend && Array.isArray(analytics.monthly_trend)) {
      return analytics.monthly_trend;
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = new Date().getMonth();
    const last6Months = months.slice(Math.max(0, currentMonthIdx - 5), currentMonthIdx + 1);
    const activeListings = Array.isArray(listings) ? listings.filter((l: any) => !String(l.status || '').toLowerCase().includes('cancel') && !l.deleted_at) : [];

    return last6Months.map((m) => {
      const monthlyItems = activeListings.filter((item: any) => {
        if (!item.created_at) return false;
        return months[new Date(item.created_at).getMonth()] === m;
      });
      const points = monthlyItems.reduce((sum: number, i: any) => {
        const kg = parseFloat(String(i?.quantity_kg || 0)) || 0;
        const rate = parseFloat(String(i?.category?.reward_rate_per_kg || 100)) || 100;
        return sum + Math.round(kg * rate);
      }, 0);
      return { month: m, points };
    });
  }, [analytics, listings]);

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Monthly Reward Points Trend
        </h3>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="pointsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="month" stroke="#a1a1aa" fontSize={11} />
            <YAxis stroke="#a1a1aa" fontSize={11} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#18181b',
                borderColor: '#3f3f46',
                color: '#ffffff',
                borderRadius: '6px',
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="points"
              stroke="#10b981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#pointsGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
