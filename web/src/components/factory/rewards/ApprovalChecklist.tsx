import React from 'react';
import { Card } from '../../ui/card';
import { CheckmarkCircle02Icon } from 'hugeicons-react';
import { Checkbox } from '../../ui/checkbox';

interface ApprovalChecklistProps {
  checks: {
    weightVerified: boolean;
    qualityVerified: boolean;
    imagesVerified: boolean;
    processingComplete: boolean;
    rewardEligible: boolean;
  };
  onChange: (key: string, val: boolean) => void;
}

export const ApprovalChecklist: React.FC<ApprovalChecklistProps> = ({ checks, onChange }) => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3 text-emerald-500">
        <CheckmarkCircle02Icon size={18} />
        <h3 className="text-sm font-bold tracking-tight uppercase">
          Mandatory 5-Point Settlement Checklist
        </h3>
      </div>

      <div className="space-y-3">
        <label className="flex items-center space-x-2.5 cursor-pointer">
          <Checkbox
            checked={checks.weightVerified}
            onCheckedChange={(checked) => onChange('weightVerified', !!checked)}
          />
          <span className="text-zinc-900 dark:text-white font-bold text-xs">
            Net Weight Audit Confirmed & Verified
          </span>
        </label>

        <label className="flex items-center space-x-2.5 cursor-pointer">
          <Checkbox
            checked={checks.qualityVerified}
            onCheckedChange={(checked) => onChange('qualityVerified', !!checked)}
          />
          <span className="text-zinc-900 dark:text-white font-bold text-xs">
            Material Purity Inspection Passed (Grade A)
          </span>
        </label>

        <label className="flex items-center space-x-2.5 cursor-pointer">
          <Checkbox
            checked={checks.imagesVerified}
            onCheckedChange={(checked) => onChange('imagesVerified', !!checked)}
          />
          <span className="text-zinc-900 dark:text-white font-bold text-xs">
            High-Res Inspection Media Archived
          </span>
        </label>

        <label className="flex items-center space-x-2.5 cursor-pointer">
          <Checkbox
            checked={checks.processingComplete}
            onCheckedChange={(checked) => onChange('processingComplete', !!checked)}
          />
          <span className="text-zinc-900 dark:text-white font-bold text-xs">
            Industrial Stage Completed on Floor
          </span>
        </label>

        <label className="flex items-center space-x-2.5 cursor-pointer">
          <Checkbox
            checked={checks.rewardEligible}
            onCheckedChange={(checked) => onChange('rewardEligible', !!checked)}
          />
          <span className="text-zinc-900 dark:text-white font-bold text-xs">
            Client Account Verified for Wallet Transfer
          </span>
        </label>
      </div>
    </Card>
  );
};
