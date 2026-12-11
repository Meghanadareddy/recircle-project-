import React, { useState } from 'react';
import { StarIcon, PencilEdit02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { RatingBreakdown } from './RatingBreakdown';
import { FactoryReviewCard } from './FactoryReviewCard';
import { EmptyReviewState } from './EmptyReviewState';
import { WidgetErrorState } from './WidgetErrorState';
import { ReviewDialog } from './ReviewDialog';
import { useFactoryReviews } from '../../hooks/useFactory';

interface FactoryReviewListProps {
  factoryId: number | string;
  factory: any;
}

export const FactoryReviewList: React.FC<FactoryReviewListProps> = ({ factoryId, factory }) => {
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useFactoryReviews(factoryId);
  const reviews = data?.items || [];

  if (isError) {
    return <WidgetErrorState title="Failed to load customer reviews" onRetry={refetch} />;
  }

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-5 font-mono">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <StarIcon size={18} className="text-amber-500 fill-amber-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Verified Customer Reviews ({reviews.length})
          </h3>
        </div>
        <Button
          onClick={() => setIsReviewModalOpen(true)}
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono shadow-xs cursor-pointer"
        >
          <PencilEdit02Icon size={14} className="mr-1.5" /> Write Review
        </Button>
      </div>

      {/* Star Breakdown Summary */}
      <RatingBreakdown rating={factory?.rating} totalReviews={reviews.length || factory?.total_reviews} />

      {/* Review Items List */}
      {isLoading ? (
        <div className="space-y-3">
          <div className="h-20 bg-zinc-100 dark:bg-zinc-800 rounded-md animate-pulse" />
        </div>
      ) : reviews.length === 0 ? (
        <EmptyReviewState onWriteReview={() => setIsReviewModalOpen(true)} />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev: any) => (
            <FactoryReviewCard key={rev.id} review={rev} />
          ))}
        </div>
      )}

      {/* Write Review Dialog Modal */}
      <ReviewDialog
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        factoryId={factoryId}
        factoryName={factory?.name}
      />
    </Card>
  );
};
