import React, { useState } from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { SparklesIcon, ArrowUp01Icon, ViewIcon } from 'hugeicons-react';
import { TransactionDetailSheet } from './TransactionDetailSheet';
import { TransactionReceipt } from './TransactionReceipt';

interface TransactionCardProps {
  transaction: any;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({ transaction }) => {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const isCredit =
    transaction.type !== 'debit' &&
    transaction.type !== 'redemption' &&
    (typeof transaction.amount === 'number'
      ? transaction.amount >= 0
      : !String(transaction.amount || '').startsWith('-'));

  return (
    <>
      <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-xs hover:border-emerald-500/30 transition-all cursor-pointer">
        <div className="flex items-center space-x-3.5 min-w-0 w-full sm:w-auto">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${isCredit ? 'bg-emerald-500/10 text-emerald-500' : 'bg-purple-500/10 text-purple-500'}`}>
            {isCredit ? <SparklesIcon size={18} /> : <ArrowUp01Icon size={18} />}
          </div>

          <div className="space-y-0.5 min-w-0 flex-1">
            <h4 className="font-bold text-zinc-900 dark:text-white truncate">
              {transaction.description || (isCredit ? 'Pickup Reward Credited' : 'UPI Payout Cashout')}
            </h4>
            <p className="text-[10px] text-zinc-500 flex items-center gap-2 flex-wrap">
              <span>{transaction.created_at ? new Date(transaction.created_at).toLocaleString() : 'Recent Entry'}</span>
              <span>•</span>
              <span className="truncate">Ref: #{transaction.id}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end space-x-3 shrink-0 w-full sm:w-auto border-t sm:border-t-0 pt-2 sm:pt-0 border-zinc-100 dark:border-zinc-800/60">
          <div className="text-left sm:text-right">
            <span className={`font-black text-xs block ${isCredit ? 'text-emerald-500' : 'text-purple-500'}`}>
              {isCredit ? `+${transaction.points || 0} PTS` : `-${transaction.points || 0} PTS`}
            </span>
            <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-500 px-1 py-0 uppercase">
              {transaction.status || 'SETTLED'}
            </Badge>
          </div>

          <Button
            onClick={() => setIsDetailOpen(true)}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-zinc-400 hover:text-zinc-900 dark:hover:text-white shrink-0"
          >
            <ViewIcon size={14} />
          </Button>
        </div>
      </Card>

      <TransactionDetailSheet
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        transaction={transaction}
        onOpenReceipt={() => setIsReceiptOpen(true)}
      />

      <TransactionReceipt
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        transaction={transaction}
      />
    </>
  );
};
