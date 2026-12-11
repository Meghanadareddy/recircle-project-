import React from 'react';
import { Button } from '../ui/button';
import { Tick02Icon, Cancel01Icon } from 'hugeicons-react';
import { useNavigate } from 'react-router-dom';

interface StickySaveBarProps {
  onSave: () => void;
  onReset: () => void;
  isSubmitting?: boolean;
}

export const StickySaveBar: React.FC<StickySaveBarProps> = ({
  onSave,
  onReset,
  isSubmitting = false,
}) => {
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 bg-zinc-900/95 backdrop-blur-md border-t border-zinc-800 text-white z-40 font-mono text-xs shadow-2xl">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        <div className="hidden md:flex items-center space-x-2 text-zinc-400 text-[11px]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span>Profile changes detected. Click save to apply update.</span>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3 w-full md:w-auto justify-end flex-wrap">
          <Button
            onClick={() => navigate('/app/account/profile')}
            variant="ghost"
            size="sm"
            className="text-zinc-400 hover:text-white text-xs font-mono cursor-pointer h-8 px-2 sm:px-3"
          >
            <Cancel01Icon size={14} className="mr-1" /> Cancel
          </Button>

          <Button
            onClick={onReset}
            variant="outline"
            size="sm"
            className="border-zinc-700 text-zinc-300 hover:text-white text-xs font-mono cursor-pointer h-8 px-2 sm:px-3"
          >
            Reset
          </Button>

          <Button
            onClick={onSave}
            disabled={isSubmitting}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs font-mono cursor-pointer h-8 px-3 sm:px-4"
          >
            <Tick02Icon size={14} className="mr-1.5" />
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
};
