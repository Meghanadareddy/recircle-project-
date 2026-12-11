import React from 'react';
import { Card } from '../ui/card';
import { RedemptionCard } from './RedemptionCard';
import { Wallet01Icon } from 'hugeicons-react';

interface RedemptionCenterProps {
  methods?: any[];
}

export const RedemptionCenter: React.FC<RedemptionCenterProps> = ({ methods = [] }) => {
  const displayMethods = methods.length > 0 ? methods : [
    { title: 'UPI Instant Payout', description: 'Instant cash transfer to GPay/PhonePe/Paytm UPI ID', fee: 'Instant (0% Fee)' },
    { title: 'Bank NEFT/IMPS Transfer', description: 'Direct bank transfer to linked account number', fee: '1-2 Hours (0% Fee)' },
    { title: 'Amazon Gift Voucher', description: 'Convert points to Amazon Shopping e-gift card', fee: 'Instant Code' },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Wallet01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Payout & Redemption Center
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {displayMethods.map((method, idx) => (
          <RedemptionCard key={idx} method={method} />
        ))}
      </div>
    </Card>
  );
};
