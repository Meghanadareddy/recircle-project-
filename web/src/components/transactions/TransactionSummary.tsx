import React from 'react';
import { Wallet01Icon, SparklesIcon, ArrowUp01Icon, ArrowDown01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface TransactionSummaryProps {
  totalCount: number;
  transactions?: any[];
}

export const TransactionSummary: React.FC<TransactionSummaryProps> = ({ totalCount, transactions = [] }) => {
  const totalEarnedPoints = transactions
    .filter((tx: any) => tx.type === 'credit')
    .reduce((sum: number, tx: any) => sum + (Number(tx.points || 0)), 0);

  const totalRedeemedPoints = transactions
    .filter((tx: any) => tx.type === 'debit')
    .reduce((sum: number, tx: any) => sum + (Number(tx.points || 0)), 0);

  const kpis = [
    {
      label: 'Total Ledger Entries',
      value: `${totalCount} Records`,
      sub: 'Verified Audit Stream',
      icon: Wallet01Icon,
      color: 'text-emerald-500',
    },
    {
      label: 'Total Rewards Earned',
      value: `+${totalEarnedPoints.toLocaleString()} PTS`,
      sub: `₹${(totalEarnedPoints * 0.01).toFixed(2)} Cash Equivalence`,
      icon: SparklesIcon,
      color: 'text-purple-500',
    },
    {
      label: 'Total Payouts Redeemed',
      value: `₹${(totalRedeemedPoints * 0.01).toFixed(2)} Cashout`,
      sub: 'Settled to Bank Account',
      icon: ArrowUp01Icon,
      color: 'text-amber-500',
    },
    {
      label: 'Net Balance Growth',
      value: `+${(totalEarnedPoints - totalRedeemedPoints).toLocaleString()} PTS`,
      sub: 'Net Active Escrow',
      icon: ArrowDown01Icon,
      color: 'text-blue-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <Card key={idx} className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 uppercase font-bold">{kpi.label}</span>
              <Icon size={14} className={kpi.color} />
            </div>
            <p className="text-base sm:text-lg font-black text-zinc-900 dark:text-white truncate">
              {kpi.value}
            </p>
            <p className="text-[10px] text-zinc-500 truncate">{kpi.sub}</p>
          </Card>
        );
      })}
    </div>
  );
};
