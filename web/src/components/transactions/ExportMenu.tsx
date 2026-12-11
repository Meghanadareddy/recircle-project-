import React from 'react';
import { Download01Icon, DocumentCodeIcon, TableIcon } from 'hugeicons-react';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { toast } from 'react-hot-toast';
import {
  exportTransactionsToCsv,
  exportTransactionsToExcel,
  exportTransactionsToPdf,
} from '../../lib/exportUtils';

interface ExportMenuProps {
  transactions?: object[];
}

export const ExportMenu: React.FC<ExportMenuProps> = ({ transactions = [] }) => {
  const handleExport = (format: 'pdf' | 'csv' | 'excel') => {
    if (format === 'pdf') {
      exportTransactionsToPdf(transactions);
      toast.success('Downloaded PDF financial statement.');
      return;
    }
    if (format === 'csv') {
      exportTransactionsToCsv(transactions);
      toast.success(`Exported ${transactions.length} transactions to CSV.`);
      return;
    }
    exportTransactionsToExcel(transactions);
    toast.success(`Exported ${transactions.length} transactions to Excel.`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-[11px] font-mono border-zinc-200 dark:border-zinc-800 cursor-pointer"
          >
            <Download01Icon size={14} className="mr-1" /> Export
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="font-mono text-xs">
        <DropdownMenuItem onClick={() => handleExport('pdf')}>
          <DocumentCodeIcon size={14} className="mr-2" /> PDF Statement
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('csv')}>
          <TableIcon size={14} className="mr-2" /> CSV Spreadsheet
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('excel')}>
          <TableIcon size={14} className="mr-2" /> Excel Workbook (.xlsx)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
