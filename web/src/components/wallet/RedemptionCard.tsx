import React from 'react';
import { Wallet01Icon, ArrowUp01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface RedemptionCardProps {
  method: any;
}

export const RedemptionCard: React.FC<RedemptionCardProps> = ({ method }) => {
  const handleRedeem = () => {
    toast.success(`Redeeming via ${method.title}...`);
  };

  return (
    <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-950/80 flex flex-col justify-between space-y-3 font-sans text-xs hover:border-emerald-500/40 transition-colors">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold shrink-0">
            <Wallet01Icon size={18} />
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold font-mono px-2 py-0.5 rounded-full border border-emerald-500/20 text-right whitespace-nowrap">
            {method.fee || '0% FEE'}
          </span>
        </div>

        <h4 className="font-bold text-zinc-900 dark:text-white text-xs leading-snug">
          {method.title}
        </h4>

        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {method.description}
        </p>
      </div>

      <Button
        onClick={handleRedeem}
        variant="outline"
        size="sm"
        className="w-full h-8.5 border-zinc-200 dark:border-zinc-800 font-bold text-xs cursor-pointer hover:bg-emerald-500 hover:text-zinc-950 hover:border-emerald-500 transition-all mt-2"
      >
        <ArrowUp01Icon size={14} className="mr-1.5" /> Redeem Now
      </Button>
    </div>
  );
};
