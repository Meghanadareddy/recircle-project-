import React, { useState } from 'react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { CancelCircleIcon } from 'hugeicons-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { toast } from 'react-hot-toast';

interface RejectPickupFormProps {
  onReject: (reason: string) => void;
  isSubmitting?: boolean;
}

export const RejectPickupForm: React.FC<RejectPickupFormProps> = ({
  onReject,
  isSubmitting = false,
}) => {
  const [reason, setReason] = useState('capacity');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      toast.error('Mandatory rejection reason required.');
      return;
    }
    onReject(reason);
  };

  return (
    <Card className="p-5 bg-red-500/5 border border-red-500/30 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-red-500/20 pb-3 text-red-600 dark:text-red-400">
        <CancelCircleIcon size={18} />
        <h3 className="text-sm font-bold tracking-tight uppercase">
          Decline / Reject Pickup Request
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[10px] text-red-600 dark:text-red-400 uppercase font-bold">
            Mandatory Rejection Reason
          </label>
          <Select value={reason} onValueChange={(val) => setReason(val || 'capacity')}>
            <SelectTrigger className="h-10 text-xs font-mono border-red-500/30">
              <SelectValue placeholder="Select Reason" />
            </SelectTrigger>
            <SelectContent font-mono text-xs>
              <SelectItem value="capacity">Processing Capacity Exceeded</SelectItem>
              <SelectItem value="material">Unsupported Waste Material Category</SelectItem>
              <SelectItem value="radius">Outside Operational Logistics Radius</SelectItem>
              <SelectItem value="safety">Safety or Hazard Concerns</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          variant="outline"
          className="w-full h-11 border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10 font-bold text-xs font-mono cursor-pointer"
        >
          <CancelCircleIcon size={16} className="mr-1.5" />
          {isSubmitting ? 'Rejecting Request...' : 'Reject Pickup Request'}
        </Button>
      </form>
    </Card>
  );
};
