import React, { useState } from 'react';
import {
  Camera01Icon,
  ZoomInAreaIcon,
  Download01Icon,
  Upload01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { ImagePreviewDialog } from './ImagePreviewDialog';
import { EmptyGalleryState } from './EmptyGalleryState';

interface WasteGalleryProps {
  images?: string[];
  onUpload?: () => void;
}

export const WasteGallery: React.FC<WasteGalleryProps> = ({ images = [], onUpload }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  if (!images || images.length === 0) {
    return <EmptyGalleryState onUpload={onUpload} />;
  }

  const activeImage = images[activeImageIndex] || images[0];

  const handleDownload = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `waste-photo-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Camera01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Waste Material Gallery ({images.length})
          </h3>
        </div>
        {onUpload && (
          <Button
            onClick={onUpload}
            variant="outline"
            size="sm"
            className="border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold font-mono cursor-pointer"
          >
            <Upload01Icon size={14} className="mr-1.5" /> Add Photos
          </Button>
        )}
      </div>

      {/* Main Hero Image Display */}
      <div className="relative group aspect-video rounded-md bg-zinc-950 overflow-hidden border border-zinc-200 dark:border-zinc-800">
        <img
          src={activeImage}
          alt={`Waste listing photo ${activeImageIndex + 1}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Hover Overlay Controls */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3 backdrop-blur-xs">
          <Button
            onClick={() => setPreviewUrl(activeImage)}
            size="sm"
            className="bg-white/90 text-zinc-900 hover:bg-white font-bold text-xs shadow-md cursor-pointer"
          >
            <ZoomInAreaIcon size={16} className="mr-1" /> View Fullscreen
          </Button>
          <Button
            onClick={() => handleDownload(activeImage)}
            variant="outline"
            size="sm"
            className="border-white/30 text-white hover:bg-white/20 font-bold text-xs cursor-pointer"
          >
            <Download01Icon size={16} className="mr-1" /> Download
          </Button>
        </div>

        {/* Index counter badge */}
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-white font-mono text-[10px]">
          {activeImageIndex + 1} / {images.length}
        </span>
      </div>

      {/* Thumbnails Row */}
      {images.length > 1 && (
        <div className="flex items-center space-x-2.5 overflow-x-auto pb-1 no-scrollbar">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImageIndex(idx)}
              className={`relative w-16 h-16 rounded-md overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                idx === activeImageIndex
                  ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                  : 'border-zinc-200 dark:border-zinc-800 opacity-60 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Dialog */}
      <ImagePreviewDialog
        isOpen={!!previewUrl}
        onClose={() => setPreviewUrl(null)}
        imageUrl={previewUrl}
        caption={`Waste Photo ${activeImageIndex + 1} of ${images.length}`}
      />
    </Card>
  );
};
