import React from 'react';
import { Button } from '../../ui/button';
import { ArrowLeft01Icon, CheckmarkCircle02Icon, CancelCircleIcon } from 'hugeicons-react';
import { useNavigate } from 'react-router-dom';

interface StickyDecisionBarProps {
  onAcceptTrigger: () => void;
  onRejectTrigger: () => void;
}

export const StickyDecisionBar: React.FC<StickyDecisionBarProps> = ({
  onAcceptTrigger,
  onRejectTrigger,
}) => {
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-900/90 backdrop-blur-md border-t border-zinc-800 text-white z-40 font-mono text-xs shadow-2xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Button
          onClick={() => navigate('/factory/dashboard')}
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-white text-xs font-mono cursor-pointer"
        >
          <ArrowLeft01Icon size={14} className="mr-1" /> Back to Dashboard
        </Button>

        <div className="flex items-center space-x-3 ml-auto">
          <Button
            onClick={onRejectTrigger}
            variant="outline"
            size="sm"
            className="border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs font-mono font-bold cursor-pointer"
          >
            <CancelCircleIcon size={14} className="mr-1" /> Decline Pickup
          </Button>

          <Button
            onClick={onAcceptTrigger}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs font-mono cursor-pointer"
          >
            <CheckmarkCircle02Icon size={14} className="mr-1.5" /> Approve & Schedule
          </Button>
        </div>
      </div>
    </div>
  );
};
