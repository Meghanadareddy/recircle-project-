import React from 'react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { Coins01Icon } from 'hugeicons-react';
import { Input } from '../../ui/input';
import { Textarea } from '../../ui/textarea';

interface RewardApprovalFormProps {
  verifiedWeight: number;
  onWeightChange: (w: number) => void;
  remarks: string;
  onRemarksChange: (r: string) => void;
  onApprove: () => void;
  isSubmitting?: boolean;
  isValidChecklist?: boolean;
}

export const RewardApprovalForm: React.FC<RewardApprovalFormProps> = ({
  verifiedWeight,
  onWeightChange,
  remarks,
  onRemarksChange,
  onApprove,
  isSubmitting = false,
  isValidChecklist = false,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApprove();
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-emerald-500/30 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3 text-emerald-500">
        <Coins01Icon size={18} />
        <h3 className="text-sm font-bold tracking-tight uppercase">
          Final Financial Settlement & Credit Authorization
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Verified Weight (KG)</label>
          <Input
            type="number"
            step="0.1"
            value={verifiedWeight}
            onChange={(e) => onWeightChange(Number(e.target.value))}
            className="h-10 text-xs font-mono bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 font-bold"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Inspection & Audit Remarks</label>
          <Textarea
            value={remarks}
            onChange={(e) => onRemarksChange(e.target.value)}
            placeholder="Enter factory settlement remarks or quality inspection notes..."
            className="text-xs font-mono bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 min-h-[80px]"
          />
        </div>

        <Button
          type="submit"
          disabled={isSubmitting || !isValidChecklist}
          className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs font-mono cursor-pointer disabled:opacity-50"
        >
          <Coins01Icon size={16} className="mr-1.5" />
          {isSubmitting ? 'Processing Wallet Transfer...' : 'Approve & Release Wallet Credit'}
        </Button>
      </form>
    </Card>
  );
};
