import React, { useState } from 'react';
import { PencilEdit02Icon, ArrowUp01Icon, ArrowDown01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface NotesCardProps {
  description?: string;
  notes?: string;
  factoryNotes?: string;
}

export const NotesCard: React.FC<NotesCardProps> = ({ description, notes, factoryNotes }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2.5 cursor-pointer select-none"
      >
        <div className="flex items-center space-x-2">
          <PencilEdit02Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Listing Notes & Specific Instructions
          </h3>
        </div>
        <button className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
          {isExpanded ? <ArrowUp01Icon size={16} /> : <ArrowDown01Icon size={16} />}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-3 text-xs">
          {/* User Listing Description */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold">Lister Material Notes</span>
            <p className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 leading-relaxed">
              {description || notes || 'No custom notes specified for this waste listing.'}
            </p>
          </div>

          {/* Factory Dispatch Instructions */}
          {factoryNotes && (
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase font-bold">Factory Center Dispatch Note</span>
              <p className="p-3 rounded-md bg-emerald-500/5 dark:bg-emerald-950/40 border border-emerald-500/20 text-emerald-900 dark:text-emerald-200 leading-relaxed">
                {factoryNotes}
              </p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
