import React, { useState } from 'react';
import { Card } from '../../ui/card';
import { Image01Icon } from 'hugeicons-react';
import { ImagePreviewDialog } from './ImagePreviewDialog';

interface WasteGalleryProps {
  images?: string[];
}

export const WasteGallery: React.FC<WasteGalleryProps> = ({ images = [] }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const displayImages = images.length > 0 ? images : [
    'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1611284446314-60a55ac0d49d?auto=format&fit=crop&w=800&q=80',
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Image01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            High-Res Material Inspection Gallery
          </h3>
        </div>
        <span className="text-[10px] text-zinc-400 font-bold">{displayImages.length} Images</span>
      </div>

      {/* Main Image Display */}
      <div
        onClick={() => setIsPreviewOpen(true)}
        className="relative h-64 sm:h-80 w-full rounded overflow-hidden cursor-pointer group bg-zinc-950 flex items-center justify-center border border-zinc-200 dark:border-zinc-800"
      >
        <img
          src={displayImages[selectedIndex]}
          alt="Material Lot Inspection"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-xs">
          Click for Fullscreen Inspection View
        </div>
      </div>

      {/* Thumbnail Strip */}
      {displayImages.length > 1 && (
        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          {displayImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`w-16 h-16 rounded overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                selectedIndex === idx ? 'border-emerald-500 scale-95' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Viewer Dialog */}
      <ImagePreviewDialog
        images={displayImages}
        currentIndex={selectedIndex}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onSelectIndex={setSelectedIndex}
      />
    </Card>
  );
};
