import React from 'react';
import { Button } from '../../ui/button';
import { ArrowLeft01Icon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { useNavigate } from 'react-router-dom';

interface StickyProcessingPanelProps {
  onAdvanceTrigger: () => void;
}

export const StickyProcessingPanel: React.FC<StickyProcessingPanelProps> = ({ onAdvanceTrigger }) => {
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-900/90 backdrop-blur-md border-t border-zinc-800 text-white z-40 font-mono text-xs shadow-2xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Button
          onClick={() => navigate('/factory/pickups')}
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-white text-xs font-mono cursor-pointer"
        >
          <ArrowLeft01Icon size={14} className="mr-1" /> Back to Pickups Stream
        </Button>

        <Button
          onClick={onAdvanceTrigger}
          size="sm"
          className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs font-mono cursor-pointer ml-auto"
        >
          <CheckmarkCircle02Icon size={14} className="mr-1.5" /> Advance Production Stage
        </Button>
      </div>
    </div>
  );
};
