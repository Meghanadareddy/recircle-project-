import React, { useState } from 'react';
import { Dialog, DialogContent } from '../../ui/dialog';
import { Button } from '../../ui/button';
import { CancelCircleIcon } from 'hugeicons-react';
import { Textarea } from '../../ui/textarea';

interface BanUserDialogProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isSubmitting?: boolean;
}

export const BanUserDialog: React.FC<BanUserDialogProps> = ({
  user,
  isOpen,
  onClose,
  onConfirm,
  isSubmitting = false,
}) => {
  const [reason, setReason] = useState('Repeated policy violation');

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-6 bg-zinc-950 border border-red-500/30 ring-0 ring-transparent rounded-xl shadow-2xl text-white font-mono text-xs space-y-4">
        <div className="flex items-center space-x-2 text-red-500 border-b border-red-500/20 pb-3">
          <CancelCircleIcon size={20} />
          <h3 className="text-sm font-bold uppercase">Suspend Account: {user.name}</h3>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Mandatory Suspension Reason</label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason for account suspension..."
            className="text-xs font-mono bg-zinc-900/90 border border-zinc-800 text-white rounded-lg min-h-[80px] focus-visible:ring-1 focus-visible:ring-red-500/40 focus-visible:border-red-500/60"
          />
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button onClick={onClose} variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
            Cancel
          </Button>
          <Button
            onClick={() => onConfirm(reason)}
            disabled={isSubmitting}
            className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs font-mono cursor-pointer"
          >
            Confirm Suspension
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
