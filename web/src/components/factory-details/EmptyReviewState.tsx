import React from 'react';
import { StarIcon, PencilEdit02Icon } from 'hugeicons-react';
import { Button } from '../ui/button';

interface EmptyReviewStateProps {
  onWriteReview?: () => void;
}

export const EmptyReviewState: React.FC<EmptyReviewStateProps> = ({ onWriteReview }) => {
  return (
    <div className="p-8 rounded-md bg-zinc-50/50 dark:bg-zinc-900/40 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-4 font-mono">
      <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto ring-8 ring-amber-500/5">
        <StarIcon size={24} className="fill-amber-500" />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          No Reviews Yet
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          This recycling facility has not received any customer reviews yet. Be the first to share your pickup experience and rate their recycling service.
        </p>
      </div>
      {onWriteReview && (
        <Button
          onClick={onWriteReview}
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono shadow-xs cursor-pointer"
        >
          <PencilEdit02Icon size={14} className="mr-1.5" /> Write First Review
        </Button>
      )}
    </div>
  );
};
