import React from 'react';
import { Camera01Icon, Upload01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';

interface EmptyGalleryStateProps {
  onUpload?: () => void;
}

export const EmptyGalleryState: React.FC<EmptyGalleryStateProps> = ({ onUpload }) => {
  return (
    <div className="p-8 rounded-md bg-zinc-50/50 dark:bg-zinc-900/40 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-4">
      <div className="w-12 h-12 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto ring-8 ring-blue-500/5">
        <Camera01Icon size={24} />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          No Images Uploaded
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          Adding clear photos of your material helps recycling factories evaluate your waste volume and quality more accurately.
        </p>
      </div>
      {onUpload && (
        <Button
          onClick={onUpload}
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono shadow-xs cursor-pointer"
        >
          <Upload01Icon size={14} className="mr-1.5" /> Upload Images
        </Button>
      )}
    </div>
  );
};
