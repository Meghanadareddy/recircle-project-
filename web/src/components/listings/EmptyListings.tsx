import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Recycle01Icon, Add01Icon } from 'hugeicons-react';

export const EmptyListings: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="p-6 sm:p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-center space-y-4 max-w-lg mx-auto shadow-xs my-4 sm:my-8 px-4">
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
        <Recycle01Icon size={28} className="sm:hidden" />
        <Recycle01Icon size={32} className="hidden sm:block" />
      </div>

      <div>
        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
          No Waste Listings Found
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto leading-relaxed">
          Upload your first recyclable waste listing and begin earning verified reward points while contributing to a cleaner environment.
        </p>
      </div>

      <button
        onClick={() => navigate('/app/recycling/create-listing')}
        className="w-full sm:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Add01Icon size={16} /> Create Your First Listing
      </button>
    </div>
  );
};
