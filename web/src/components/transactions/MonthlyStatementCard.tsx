import React from 'react';
import { Calendar01Icon, Download01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';
import { exportTransactionsToPdf } from '../../lib/exportUtils';

interface MonthlyStatementCardProps {
  transactions?: any[];
}

export const MonthlyStatementCard: React.FC<MonthlyStatementCardProps> = ({ transactions = [] }) => {
  const currentMonthName = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
  
  const earnedPts = transactions
    .filter((tx: any) => tx.type === 'credit')
    .reduce((sum: number, tx: any) => sum + Number(tx.points || 0), 0);

  const redeemedPts = transactions
    .filter((tx: any) => tx.type === 'debit')
    .reduce((sum: number, tx: any) => sum + Number(tx.points || 0), 0);

  const recordCount = transactions.length;

  return (
    <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs flex items-center justify-between gap-4 font-mono text-xs">
      <div className="flex items-center space-x-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold shrink-0">
          <Calendar01Icon size={18} />
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-zinc-900 dark:text-white text-xs truncate">{currentMonthName} Statement</h4>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
            ₹{(earnedPts * 0.01).toFixed(2)} Earned • ₹{(redeemedPts * 0.01).toFixed(2)} Redeemed • {recordCount} Records
          </p>
        </div>
      </div>

      <Button
        onClick={() => {
          exportTransactionsToPdf(transactions, {
            title: `ReCircle ${currentMonthName} Statement`,
            subtitle: `Monthly Financial Statement (${recordCount} Records)`,
            filename: `recircle_monthly_statement_${Date.now()}.pdf`,
          });
          toast.success(`Downloaded ${currentMonthName} Statement PDF.`);
        }}
        variant="outline"
        size="sm"
        className="h-8 text-[11px] border-zinc-200 dark:border-zinc-800 font-bold shrink-0 cursor-pointer"
      >
        <Download01Icon size={13} className="mr-1" /> PDF
      </Button>
    </Card>
  );
};
