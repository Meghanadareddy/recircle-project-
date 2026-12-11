import React from 'react';
import { ShieldKeyIcon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

export const WalletSecurityCard: React.FC = () => {
  return (
    <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-2 font-mono text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-zinc-900 dark:text-white font-bold">
          <ShieldKeyIcon size={16} className="text-emerald-500" />
          <span>Fintech Security Status</span>
        </div>
        <CheckmarkCircle02Icon size={14} className="text-emerald-500" />
      </div>
      <p className="text-[10px] text-zinc-500">256-Bit SSL Encrypted Escrow • Bank Verification Passed</p>
    </Card>
  );
};
