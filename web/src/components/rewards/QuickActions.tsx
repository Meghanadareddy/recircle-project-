import React from 'react';
import { Wallet01Icon, Download01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { exportEsgImpactPdf } from '../../lib/exportUtils';

interface QuickActionsProps {
  wallet?: object;
  user?: object | null;
  analytics?: object;
  listings?: object[];
  pickups?: object[];
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  wallet = {},
  user,
  analytics = {},
  listings = [],
  pickups = [],
}) => {
  const navigate = useNavigate();

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3 font-mono text-xs">
      <h4 className="font-bold text-zinc-900 dark:text-white text-xs">Quick Rewards Actions</h4>
      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={() => navigate('/app/rewards/wallet')}
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
        >
          <Wallet01Icon size={14} className="mr-1" /> Redeem
        </Button>
        <Button
          onClick={() => {
            exportEsgImpactPdf(wallet, user, analytics, listings, pickups);
            toast.success('Downloaded ESG impact report PDF.');
          }}
          variant="outline"
          size="sm"
          className="border-zinc-200 dark:border-zinc-800 text-xs cursor-pointer"
        >
          <Download01Icon size={14} className="mr-1" /> ESG Report
        </Button>
      </div>
    </Card>
  );
};
