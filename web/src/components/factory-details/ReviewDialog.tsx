import React, { useState } from 'react';
import { StarIcon, PencilEdit02Icon } from 'hugeicons-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { toast } from 'react-hot-toast';
import { useSubmitFactoryReview } from '../../hooks/useFactory';

interface ReviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  factoryId: number | string;
  factoryName?: string;
}

export const ReviewDialog: React.FC<ReviewDialogProps> = ({
  isOpen,
  onClose,
  factoryId,
  factoryName = 'Recycling Facility',
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const submitMutation = useSubmitFactoryReview();

  const handleSubmit = () => {
    if (!comment.trim()) {
      toast.error('Please enter a review comment');
      return;
    }

    submitMutation.mutate(
      { factoryId: Number(factoryId), rating, comment },
      {
        onSuccess: () => {
          toast.success('Thank you! Your feedback review has been submitted.');
          setComment('');
          onClose();
        },
        onError: () => {
          toast.error('Failed to submit review. Please try again.');
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 rounded-md font-mono text-xs space-y-4">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-emerald-500">
            <PencilEdit02Icon size={20} />
            <DialogTitle className="text-base font-bold text-zinc-900 dark:text-white">
              Write Customer Feedback Review
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-zinc-500">
            Rate your recycling collection experience with {factoryName}.
          </DialogDescription>
        </DialogHeader>

        {/* Rating Selector */}
        <div className="space-y-1.5 text-center">
          <span className="text-[10px] text-zinc-400 uppercase font-bold">Select Service Rating</span>
          <div className="flex items-center justify-center space-x-2 py-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => setRating(s)}
                className="p-1 cursor-pointer transition-transform hover:scale-110"
              >
                <StarIcon
                  size={24}
                  className={s <= rating ? 'text-amber-500 fill-amber-500' : 'text-zinc-300 dark:text-zinc-700'}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Review Comment Textarea */}
        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase font-bold">Your Review Notes</span>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share details about pickup punctuality, weight accuracy, driver professionalism..."
            className="h-28 text-xs font-mono bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
          />
        </div>

        <DialogFooter className="flex space-x-2 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-zinc-200 dark:border-zinc-800 text-xs font-mono"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitMutation.isPending}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono"
          >
            Submit Feedback Review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
