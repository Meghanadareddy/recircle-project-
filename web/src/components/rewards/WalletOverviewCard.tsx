import React from 'react';
import { Wallet01Icon, ArrowUp01Icon, Download01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';
import { exportWalletStatementPdf } from '../../lib/exportUtils';

interface WalletOverviewCardProps {
  wallet: any;
  user?: any;
  transactions?: any[];
}

export const WalletOverviewCard: React.FC<WalletOverviewCardProps> = ({
  wallet,
  user,
  transactions = [],
}) => {
  const balance = Number(wallet?.balance ?? user?.wallet_balance ?? 0);
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Wallet01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Green Wallet Overview
          </h3>
        </div>
        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
          ACTIVE
        </span>
      </div>

      <div className="p-4 rounded bg-gradient-to-r from-zinc-900 to-zinc-950 text-white space-y-2">
        <span className="text-[10px] text-zinc-400 uppercase">Available Cash Balance</span>
        <h2 className="text-2xl font-black text-emerald-400">₹{balance.toFixed(2)}</h2>
        <p className="text-[10px] text-zinc-400">Equivalent to {points} Eco-Points</p>
      </div>

      <div className="flex items-center space-x-2 pt-1">
        <Button
          onClick={() => toast.success('Initiated payout transfer to linked UPI bank account...')}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono h-9 cursor-pointer"
        >
          <ArrowUp01Icon size={14} className="mr-1" /> Withdraw Payout
        </Button>
        <Button
          onClick={() => {
            exportWalletStatementPdf(wallet || {}, user, transactions);
            toast.success('Downloaded wallet statement PDF.');
          }}
          variant="outline"
          className="border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-mono h-9 cursor-pointer"
        >
          <Download01Icon size={14} className="mr-1" /> Statement
        </Button>
      </div>
    </Card>
  );
};
