import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SparklesIcon, Upload01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';

export const RewardsEmptyState: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="p-8 rounded-md bg-purple-500/5 border border-dashed border-purple-500/30 text-center space-y-4 font-mono">
      <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center mx-auto">
        <SparklesIcon size={24} />
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
          Start Recycling to Earn Eco Rewards
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
          Complete your first waste pickup to unlock points, wallet balance, and environmental badges.
        </p>
      </div>
      <Button
        onClick={() => navigate('/upload')}
        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono cursor-pointer"
      >
        <Upload01Icon size={14} className="mr-1.5" /> Upload Waste Listing
      </Button>
    </div>
  );
};
