import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { useRewardTransactions } from '../../hooks/useRewards';

export const TransactionTable: React.FC = () => {
  const navigate = useNavigate();
  const { data: dbTransactions = [], isLoading } = useRewardTransactions();

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-3">
        <div className="space-y-0.5">
          <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <Wallet02Icon size={18} className="text-emerald-500" />
            Recent Financial & Reward Transactions
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time ledger of reward points credited and wallet withdrawals (₹ INR).
          </p>
        </div>

        <Button
          size="xs"
          variant="outline"
          onClick={() => navigate('/rewards-wallet')}
          className="text-xs border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 hover:text-emerald-500 transition-colors"
        >
          View Full Ledger →
        </Button>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-xs text-zinc-400 font-mono animate-pulse">
          Loading Financial Ledger...
        </div>
      ) : dbTransactions.length === 0 ? (
        <div className="py-8 text-center space-y-1">
          <p className="text-xs text-zinc-500 font-medium">No transactions recorded yet.</p>
          <p className="text-[11px] text-zinc-400">Complete waste recycling pickups to earn green rewards!</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800 font-medium">
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3 text-right">Points</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono">
              {dbTransactions.map((txn: any) => (
                <tr key={txn.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                  <td className="py-3 px-3 font-bold text-zinc-900 dark:text-white">TXN-#{txn.id}</td>
                  <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">
                    {txn.created_at ? new Date(txn.created_at).toLocaleString() : 'Recent'}
                  </td>
                  <td className="py-3 px-3 font-medium text-zinc-700 dark:text-zinc-300">
                    {txn.type || 'Reward Credit'}
                  </td>
                  <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400 font-sans">
                    {txn.description || 'Pickup reward credited'}
                  </td>
                  <td className={`py-3 px-3 text-right font-bold ${txn.points >= 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                    {txn.points >= 0 ? `+${txn.points}` : txn.points} PTS
                  </td>
                  <td className={`py-3 px-3 text-right font-bold ${txn.amount >= 0 ? 'text-emerald-500' : 'text-zinc-400'}`}>
                    {txn.amount >= 0 ? `+₹${txn.amount}` : `-₹${Math.abs(txn.amount)}`}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px]">
                      Completed
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};
