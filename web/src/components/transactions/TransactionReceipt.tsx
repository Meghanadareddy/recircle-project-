import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ShieldKeyIcon, Download01Icon, QrCodeIcon } from 'hugeicons-react';
import { toast } from 'react-hot-toast';
import { exportTransactionReceiptPdf } from '../../lib/exportUtils';

interface TransactionReceiptProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: any;
}

export const TransactionReceipt: React.FC<TransactionReceiptProps> = ({
  isOpen,
  onClose,
  transaction,
}) => {
  if (!transaction) return null;

  const handlePrint = () => {
    exportTransactionReceiptPdf(transaction);
    toast.success(`Downloaded transaction receipt PDF #${transaction.id}.`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-900 dark:text-white">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-emerald-500">
            <ShieldKeyIcon size={18} />
            <DialogTitle className="text-base font-bold font-mono">
              OFFICIAL FINANCIAL RECEIPT
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-zinc-500 font-mono">
            Transaction Ref: #{transaction.id} • Audited Escrow
          </DialogDescription>
        </DialogHeader>

        <div className="p-4 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
            <span className="text-zinc-500">Amount / Reward</span>
            <span className="font-black text-sm text-emerald-600 dark:text-emerald-400">
              {transaction.points || transaction.amount || '+250 PTS'}
            </span>
          </div>

          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-zinc-500">Description:</span>
              <span className="font-bold">{transaction.description || 'Pickup Settlement'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Timestamp:</span>
              <span>{transaction.created_at || 'Today, 2:30 PM'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Status:</span>
              <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500 px-1 py-0">
                SETTLED
              </Badge>
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 text-center">
            <QrCodeIcon size={40} className="mx-auto text-zinc-700 dark:text-zinc-300" />
            <span className="text-[9px] text-zinc-400 block mt-1">ReCircle FinTech Verified Token</span>
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button onClick={handlePrint} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer">
            <Download01Icon size={14} className="mr-1" /> Download PDF Receipt
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
