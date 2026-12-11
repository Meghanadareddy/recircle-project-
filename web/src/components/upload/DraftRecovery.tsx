import React from 'react';
import { InformationSquareIcon, Delete02Icon, RefreshIcon } from 'hugeicons-react';

interface DraftRecoveryProps {
  onRestore: () => void;
  onDiscard: () => void;
}

export const DraftRecovery: React.FC<DraftRecoveryProps> = ({ onRestore, onDiscard }) => {
  return (
    <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/60 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-sm bg-emerald-500 text-white flex items-center justify-center shrink-0">
          <InformationSquareIcon size={20} />
        </div>
        <div>
          <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
            Unsaved Listing Draft Detected
          </h4>
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
            You have an incomplete waste listing draft saved from a previous session. Would you like to restore it?
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        <button
          type="button"
          onClick={onDiscard}
          className="px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-red-500 rounded-sm text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Delete02Icon size={14} />
          Discard
        </button>

        <button
          type="button"
          onClick={onRestore}
          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-sm text-xs font-semibold shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
        >
          <RefreshIcon size={14} />
          Restore Draft
        </button>
      </div>
    </div>
  );
};
