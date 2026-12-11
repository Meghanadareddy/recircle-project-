import React from 'react';
import { Cancel01Icon, Download01Icon } from 'hugeicons-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';

interface ImagePreviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
  caption?: string;
}

export const ImagePreviewDialog: React.FC<ImagePreviewDialogProps> = ({
  isOpen,
  onClose,
  imageUrl,
  caption = 'Waste Listing Photo Preview',
}) => {
  if (!imageUrl) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `waste-image-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-zinc-950/95 border-zinc-800 p-2 text-white shadow-2xl overflow-hidden rounded-md">
        <DialogTitle className="sr-only">{caption}</DialogTitle>
        <DialogDescription className="sr-only">High resolution image preview</DialogDescription>
        
        <div className="relative flex flex-col items-center justify-center min-h-[400px] max-h-[80vh] p-2">
          {/* Header Action Bar */}
          <div className="absolute top-3 right-3 z-20 flex items-center space-x-2 bg-black/60 backdrop-blur-md p-1.5 rounded-md border border-white/10">
            <Button
              onClick={handleDownload}
              variant="ghost"
              size="sm"
              className="text-zinc-300 hover:text-white hover:bg-white/10 text-xs font-mono"
            >
              <Download01Icon size={16} className="mr-1" /> Download
            </Button>
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="text-zinc-300 hover:text-white hover:bg-white/10 p-1.5"
            >
              <Cancel01Icon size={18} />
            </Button>
          </div>

          <img
            src={imageUrl}
            alt={caption}
            className="max-h-[75vh] w-auto object-contain rounded-md shadow-md"
          />

          {caption && (
            <p className="text-xs font-mono text-zinc-400 mt-2 text-center">
              {caption}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
