import React from 'react';
import { Dialog, DialogContent } from '../../ui/dialog';
import { Button } from '../../ui/button';
import { ShieldKeyIcon } from 'hugeicons-react';

interface VerifyFactoryDialogProps {
  factory: any;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting?: boolean;
}

export const VerifyFactoryDialog: React.FC<VerifyFactoryDialogProps> = ({
  factory,
  isOpen,
  onClose,
  onConfirm,
  isSubmitting = false,
}) => {
  if (!factory) return null;

  const currentVerified = factory.is_verified;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-6 bg-zinc-950 border border-emerald-500/30 ring-0 ring-transparent rounded-xl shadow-2xl text-white font-mono text-xs space-y-4">
        <div className="flex items-center space-x-2 text-emerald-500 border-b border-emerald-500/20 pb-3">
          <ShieldKeyIcon size={20} />
          <h3 className="text-sm font-bold uppercase">Toggle Verification: {factory.name}</h3>
        </div>

        <p className="text-xs text-zinc-300 leading-relaxed font-sans">
          Are you sure you want to {currentVerified ? 'revoke verification for' : 'grant verified status to'}{' '}
          <strong className="text-white">{factory.name}</strong>?
        </p>

        <div className="flex justify-end space-x-2 pt-2">
          <Button onClick={onClose} variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono cursor-pointer"
          >
            Confirm Verification Change
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
