import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Comment01Icon, Add01Icon, ArrowRight01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';

export const ChatEmptyState: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[65vh] p-6 text-center space-y-5 max-w-lg mx-auto font-sans">
      <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center ring-8 ring-emerald-500/5 shadow-sm">
        <Comment01Icon size={32} />
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
          No Active Chat Sessions
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-md mx-auto">
          Direct communication unlocks automatically once a waste collection offer is accepted or scheduled with a verified recycling facility driver.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs sm:max-w-none justify-center pt-2">
        <Button
          onClick={() => navigate('/app/recycling/create-listing')}
          size="sm"
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono shadow-md shadow-emerald-500/20 cursor-pointer h-10 px-5"
        >
          <Add01Icon size={16} className="mr-1.5" /> Create Waste Listing
        </Button>
        <Button
          onClick={() => navigate('/app/recycling/listings')}
          variant="outline"
          size="sm"
          className="w-full sm:w-auto border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold font-mono cursor-pointer h-10 px-5"
        >
          View My Listings <ArrowRight01Icon size={14} className="ml-1.5" />
        </Button>
      </div>
    </div>
  );
};
