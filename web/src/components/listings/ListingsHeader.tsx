import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Add01Icon,
  RefreshIcon,
  Download01Icon,
  Recycle01Icon,
} from 'hugeicons-react';

interface ListingsHeaderProps {
  onRefresh: () => void;
  onExport: () => void;
  isRefreshing?: boolean;
}

export const ListingsHeader: React.FC<ListingsHeaderProps> = ({
  onRefresh,
  onExport,
  isRefreshing = false,
}) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
      <div>
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-1">
          <span>User Portal</span>
          <span>/</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
            <Recycle01Icon size={12} /> My Waste Listings
          </span>
        </div>

        <h1 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
          My Waste Listings Workspace
        </h1>
        <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Track, manage, and monitor every recycling submission from creation to completion.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="px-3.5 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-sm text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshIcon size={16} className={isRefreshing ? 'animate-spin text-emerald-500' : ''} />
          <span>Refresh</span>
        </button>

        <button
          type="button"
          onClick={onExport}
          className="px-3.5 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-sm text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Download01Icon size={16} />
          <span>Export CSV</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/upload')}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-sm text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Add01Icon size={16} />
          <span>Create New Listing</span>
        </button>
      </div>
    </div>
  );
};
