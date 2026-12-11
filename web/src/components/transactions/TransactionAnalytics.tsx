import React, { useMemo } from 'react';
import { Card } from '../ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TransactionAnalyticsProps {
  transactions?: any[];
}

export const TransactionAnalytics: React.FC<TransactionAnalyticsProps> = ({ transactions = [] }) => {
  const data = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = new Date().getMonth();
    const last6Months = months.slice(Math.max(0, currentMonthIdx - 5), currentMonthIdx + 1);

    return last6Months.map((m) => {
      const monthlyTxs = transactions.filter((tx: any) => {
        if (!tx.created_at) return false;
        return months[new Date(tx.created_at).getMonth()] === m;
      });
      const earnings = monthlyTxs.reduce((sum: number, tx: any) => sum + (Number(tx.points || 0)), 0);
      return { month: m, earnings };
    });
  }, [transactions]);

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Financial Statement Analytics Trend
        </h3>
      </div>

      <div className="h-56 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="txGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="month" stroke="#a1a1aa" fontSize={11} />
            <YAxis stroke="#a1a1aa" fontSize={11} />
            <Tooltip
              cursor={false}
              formatter={(val: any) => [`${Number(val || 0).toLocaleString()} PTS`, 'Earnings']}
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
              dataKey="earnings"
              stroke="#10b981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#txGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
