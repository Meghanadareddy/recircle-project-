import React from 'react';
import { SparklesIcon } from 'hugeicons-react';
import { Card } from '../ui/card';

export const SmartRecommendations: React.FC = () => {
  return (
    <Card className="p-4 bg-gradient-to-r from-purple-500/10 to-emerald-500/10 border border-purple-500/30 rounded-md shadow-xs space-y-2 font-mono text-xs">
      <div className="flex items-center space-x-2 text-purple-500 font-bold">
        <SparklesIcon size={16} />
        <span>AI Eco-Reward Recommendation</span>
      </div>
      <p className="text-zinc-700 dark:text-zinc-300 text-[11px] leading-relaxed">
        Recycle PET plastic waste before Friday to receive 1.5x multiplier points on your next pickup.
      </p>
    </Card>
  );
};
