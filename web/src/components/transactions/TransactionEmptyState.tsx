import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet01Icon, Upload01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';

interface TransactionEmptyStateProps {
  onResetFilters?: () => void;
}

export const TransactionEmptyState: React.FC<TransactionEmptyStateProps> = ({ onResetFilters }) => {
  const navigate = useNavigate();

  return (
    <div className="p-8 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-4 font-mono">
      <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
        <Wallet01Icon size={24} />
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
          No Transaction Records Found
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
          No financial statement entries match your active search filters or month selection.
        </p>
      </div>
      <div className="flex items-center justify-center space-x-2">
        {onResetFilters && (
          <Button
            onClick={onResetFilters}
            variant="outline"
            size="sm"
            className="text-xs font-bold font-mono border-zinc-200 dark:border-zinc-800 cursor-pointer"
          >
            Clear Search & Filters
          </Button>
        )}
        <Button
          onClick={() => navigate('/upload')}
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono cursor-pointer"
        >
          <Upload01Icon size={14} className="mr-1.5" /> Upload Waste Listing
        </Button>
      </div>
    </div>
  );
};
