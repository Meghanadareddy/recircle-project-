import React from 'react';
import { Button } from '../../ui/button';
import { ArrowLeft01Icon, Bookmark02Icon, Share01Icon } from 'hugeicons-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface PickupActionPanelProps {
  listing: any;
}

export const PickupActionPanel: React.FC<PickupActionPanelProps> = () => {
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-900/90 backdrop-blur-md border-t border-zinc-800 text-white z-40 font-mono text-xs shadow-2xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Button
          onClick={() => navigate('/factory/waste')}
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-white text-xs font-mono cursor-pointer"
        >
          <ArrowLeft01Icon size={14} className="mr-1" /> Back to Marketplace
        </Button>

        <div className="flex items-center space-x-3 ml-auto">
          <Button
            onClick={() => toast.success('Listing bookmarked to factory watchlist')}
            variant="outline"
            size="sm"
            className="border-zinc-700 text-zinc-300 hover:text-white text-xs font-mono cursor-pointer"
          >
            <Bookmark02Icon size={14} className="mr-1" /> Bookmark
          </Button>

          <Button
            onClick={() => toast.success('Share link copied to clipboard!')}
            variant="outline"
            size="sm"
            className="border-zinc-700 text-zinc-300 hover:text-white text-xs font-mono cursor-pointer"
          >
            <Share01Icon size={14} className="mr-1" /> Share
          </Button>

          <Button
            onClick={() => toast.success('Pickup procurement request submitted to listing owner!')}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs font-mono cursor-pointer"
          >
            Submit Pickup Request
          </Button>
        </div>
      </div>
    </div>
  );
};
