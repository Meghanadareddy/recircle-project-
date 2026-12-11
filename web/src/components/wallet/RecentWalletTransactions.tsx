import React from 'react';
import { Wallet01Icon, ArrowUp01Icon, SparklesIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface RecentWalletTransactionsProps {
  transactions?: any[];
}

export const RecentWalletTransactions: React.FC<RecentWalletTransactionsProps> = ({ transactions = [] }) => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Wallet01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Recent Wallet Transactions
          </h3>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="py-6 text-center text-zinc-400 font-sans text-xs">
          No recent wallet transactions recorded.
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx, idx) => (
            <div key={idx} className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  {tx.type === 'credit' ? <SparklesIcon size={16} /> : <ArrowUp01Icon size={16} />}
                </div>
                <div>
                  <h4 className="font-bold text-zinc-900 dark:text-white text-xs">{tx.title || tx.description || 'Recycling Reward'}</h4>
                  <p className="text-[10px] text-zinc-500">{tx.created_at ? new Date(tx.created_at).toLocaleDateString() : 'Recent'}</p>
                </div>
              </div>

              <div className="text-right">
                <span className={`font-black text-xs block ${tx.type === 'credit' ? 'text-emerald-500' : 'text-purple-500'}`}>
                  {tx.type === 'credit' ? `+₹${((tx.points || 0) * 0.01).toFixed(2)}` : `-₹${((tx.points || 0) * 0.01).toFixed(2)}`}
                </span>
                <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-500 px-1 py-0">
                  {tx.status || 'SETTLED'}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
