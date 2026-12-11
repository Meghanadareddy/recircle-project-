import React from 'react';
import { Camera01Icon } from 'hugeicons-react';

export const EmptyGalleryState: React.FC = () => {
  return (
    <div className="p-8 rounded-md bg-zinc-50/50 dark:bg-zinc-900/40 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-3 font-mono">
      <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto">
        <Camera01Icon size={20} />
      </div>
      <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
        No Facility Photos Uploaded
      </h4>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
        Facility and equipment photos have not been published by this recycling center yet.
      </p>
    </div>
  );
};
