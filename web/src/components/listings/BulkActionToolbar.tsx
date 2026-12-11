import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download01Icon, Cancel01Icon } from 'hugeicons-react';

interface BulkActionToolbarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkExport: () => void;
  onBulkCancel: () => void;
}

export const BulkActionToolbar: React.FC<BulkActionToolbarProps> = ({
  selectedCount,
  onClearSelection,
  onBulkExport,
  onBulkCancel,
}) => {
  if (selectedCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-zinc-900 dark:bg-zinc-900 text-white border border-zinc-800 px-4 py-2.5 rounded-sm shadow-2xl flex items-center gap-3.5 text-xs font-mono"
      >
        <span className="font-bold text-emerald-400">
          {selectedCount} listing{selectedCount > 1 ? 's' : ''} selected
        </span>

        <div className="h-4 w-px bg-zinc-800" />

        <div className="flex items-center gap-2 font-sans font-semibold">
          <button
            onClick={onBulkExport}
            className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-sm transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Download01Icon size={14} /> Export CSV
          </button>

          <button
            onClick={onBulkCancel}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-sm transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Cancel01Icon size={14} /> Cancel Selected
          </button>

          <button
            onClick={onClearSelection}
            className="px-2 py-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Clear Selection"
          >
            Clear
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
