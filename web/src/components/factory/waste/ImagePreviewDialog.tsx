import React from 'react';
import { Dialog, DialogContent } from '../../ui/dialog';
import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon } from 'hugeicons-react';
import { Button } from '../../ui/button';

interface ImagePreviewDialogProps {
  images: string[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onSelectIndex: (idx: number) => void;
}

export const ImagePreviewDialog: React.FC<ImagePreviewDialogProps> = ({
  images,
  currentIndex,
  isOpen,
  onClose,
  onSelectIndex,
}) => {
  if (images.length === 0) return null;

  const currentImg = images[currentIndex] || images[0];

  const handlePrev = () => {
    onSelectIndex((currentIndex - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    onSelectIndex((currentIndex + 1) % images.length);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl p-2 bg-zinc-950/95 border border-zinc-800 text-white font-mono text-xs">
        <div className="relative flex flex-col items-center justify-center min-h-[400px]">
          {/* Header Bar */}
          <div className="w-full flex items-center justify-between p-3 border-b border-zinc-800 text-xs">
            <span className="text-zinc-400 font-bold">
              Material High-Res View ({currentIndex + 1} / {images.length})
            </span>
            <Button onClick={onClose} variant="ghost" size="sm" className="h-7 w-7 p-0 text-zinc-400 hover:text-white">
              <Cancel01Icon size={16} />
            </Button>
          </div>

          {/* Main Display Image */}
          <div className="py-6 flex items-center justify-center max-h-[70vh] overflow-hidden">
            <img
              src={currentImg}
              alt="High-Res Material Inspection"
              className="max-h-[65vh] w-auto object-contain rounded shadow-2xl"
            />
          </div>

          {/* Navigation Controls */}
          {images.length > 1 && (
            <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
              <Button
                onClick={handlePrev}
                variant="outline"
                size="sm"
                className="h-9 w-9 p-0 bg-zinc-900/80 border-zinc-700 text-white rounded-full pointer-events-auto cursor-pointer"
              >
                <ArrowLeft01Icon size={16} />
              </Button>

              <Button
                onClick={handleNext}
                variant="outline"
                size="sm"
                className="h-9 w-9 p-0 bg-zinc-900/80 border-zinc-700 text-white rounded-full pointer-events-auto cursor-pointer"
              >
                <ArrowRight01Icon size={16} />
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
