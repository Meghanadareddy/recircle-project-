import React from 'react';
import { Coins01Icon, ArrowLeft01Icon } from 'hugeicons-react';
import { Button } from '../../ui/button';
import { useNavigate } from 'react-router-dom';

export const RewardApprovalEmptyState: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="p-12 rounded-md bg-emerald-500/5 border border-dashed border-emerald-500/30 text-center space-y-4 font-mono my-8 max-w-2xl mx-auto">
      <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
        <Coins01Icon size={28} />
      </div>
      <div className="space-y-1">
        <h4 className="text-base font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
          Reward Settlement Ticket Not Available
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed font-sans">
          The requested pickup reward approval ticket could not be located or has already been settled.
        </p>
      </div>
      <Button
        onClick={() => navigate('/factory/pickups')}
        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono cursor-pointer"
      >
        <ArrowLeft01Icon size={14} className="mr-1.5" /> Return to Pickup Operations
      </Button>
    </div>
  );
};
