import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Wallet01Icon, Download01Icon, ShieldKeyIcon } from 'hugeicons-react';

interface TransactionDetailSheetProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: any;
  onOpenReceipt: () => void;
}

export const TransactionDetailSheet: React.FC<TransactionDetailSheetProps> = ({
  isOpen,
  onClose,
  transaction,
  onOpenReceipt,
}) => {
  if (!transaction) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-900 dark:text-white space-y-4">
        <SheetHeader>
          <div className="flex items-center space-x-2 text-emerald-500">
            <Wallet01Icon size={18} />
            <SheetTitle className="text-base font-bold font-mono">
              Transaction Details #{transaction.id}
            </SheetTitle>
          </div>
          <SheetDescription className="text-xs text-zinc-500 font-mono">
            Audited Green Wallet Escrow Entry
          </SheetDescription>
        </SheetHeader>

        <div className="p-4 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
          <span className="text-[10px] text-zinc-400 uppercase">Settlement Amount</span>
          <h2 className="text-xl font-black text-emerald-600 dark:text-emerald-400">
            {transaction.points || transaction.amount || '+250 PTS'}
          </h2>
          <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500">
            <ShieldKeyIcon size={10} className="mr-0.5" /> SETTLED IN WALLET
          </Badge>
        </div>

        <div className="space-y-2 text-[11px]">
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
            <span className="text-zinc-500">Description</span>
            <span className="font-bold">{transaction.description || 'Pickup Reward'}</span>
          </div>
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
            <span className="text-zinc-500">Timestamp</span>
            <span>{transaction.created_at || 'Today, 2:30 PM'}</span>
          </div>
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
            <span className="text-zinc-500">Reference Token</span>
            <span className="font-bold">TX-88402910</span>
          </div>
        </div>

        <Button onClick={onOpenReceipt} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono">
          <Download01Icon size={14} className="mr-1.5" /> View Official Receipt
        </Button>
      </SheetContent>
    </Sheet>
  );
};
