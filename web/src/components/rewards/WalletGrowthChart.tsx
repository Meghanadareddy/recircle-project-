import React, { useMemo } from 'react';
import { Card } from '../ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface WalletGrowthChartProps {
  analytics?: any;
  listings?: any[];
  pickups?: any[];
  wallet?: any;
  user?: any;
}

export const WalletGrowthChart: React.FC<WalletGrowthChartProps> = ({
  analytics,
  listings = [],
  pickups = [],
  wallet,
  user,
}) => {
  const data = useMemo(() => {
    if (analytics?.wallet_growth && Array.isArray(analytics.wallet_growth) && analytics.wallet_growth.length > 0) {
      return analytics.wallet_growth;
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = new Date().getMonth();
    const last6Months = months.slice(Math.max(0, currentMonthIdx - 5), currentMonthIdx + 1);

    const currentBalance = parseFloat(String(user?.wallet_balance ?? wallet?.wallet_balance ?? wallet?.balance ?? 0));
    
    // Sum completed pickup prices
    const pickupList = Array.isArray(pickups) ? pickups : Array.isArray((pickups as any)?.data) ? (pickups as any).data : [];
    const completedPickupsPrice = pickupList.reduce((sum: number, p: any) => {
      if (String(p.status || '').toLowerCase() === 'completed') {
        return sum + (parseFloat(String(p.offered_price || 750)) || 750);
      }
      return sum;
    }, 0);

    const targetBalance = Math.max(currentBalance, completedPickupsPrice, 750);

    return last6Months.map((m, idx) => {
      const isCurrentMonth = idx === last6Months.length - 1;
      const val = isCurrentMonth ? targetBalance : 0;
      return { month: m, balance: Math.round(val * 100) / 100 };
    });
  }, [analytics, listings, pickups, wallet, user]);

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Wallet Growth (₹ Cash Value)
        </h3>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="month" stroke="#a1a1aa" fontSize={11} />
            <YAxis stroke="#a1a1aa" fontSize={11} />
            <Tooltip
              cursor={false}
              formatter={(val: any) => [`₹${parseFloat(String(val || 0)).toFixed(2)}`, 'Wallet Balance']}
              contentStyle={{
                backgroundColor: '#18181b',
                borderColor: '#3f3f46',
                color: '#ffffff',
                borderRadius: '6px',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="balance" fill="#a855f7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
