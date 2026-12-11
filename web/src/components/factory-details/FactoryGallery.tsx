import React from 'react';
import { Camera01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { EmptyGalleryState } from './EmptyGalleryState';

interface FactoryGalleryProps {
  images?: string[];
}

export const FactoryGallery: React.FC<FactoryGalleryProps> = ({ images = [] }) => {
  if (!images || images.length === 0) {
    return <EmptyGalleryState />;
  }

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Camera01Icon size={18} className="text-blue-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Facility Infrastructure & Equipment Gallery ({images.length})
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {images.map((imgUrl, idx) => (
          <div
            key={idx}
            className="h-28 rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 group relative"
          >
            <img
              src={imgUrl}
              alt={`Facility View ${idx + 1}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          </div>
        ))}
      </div>
    </Card>
  );
};
