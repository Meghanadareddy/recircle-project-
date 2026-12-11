import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload01Icon,
  Delete02Icon,
  RefreshIcon,
  CheckmarkCircle02Icon,
  AlertCircleIcon,
  InformationSquareIcon,
  Camera01Icon,
} from 'hugeicons-react';

export interface LocalImageFile {
  id: string;
  file: File;
  previewUrl: string;
  compressedSize: number;
  originalSize: number;
}

interface ImageUploaderProps {
  images: LocalImageFile[];
  onChangeImages: (images: LocalImageFile[]) => void;
  onNext: () => void;
  onBack: () => void;
}

const MAX_IMAGES = 5;

// Client-side image canvas compressor
const compressImage = (file: File): Promise<{ file: File; compressedSize: number; previewUrl: string }> => {
  return new Promise((resolve) => {
    // Baseline blob fallback URL
    let blobPreviewUrl = '';
    try {
      blobPreviewUrl = URL.createObjectURL(file);
    } catch {}

    const reader = new FileReader();
    reader.onerror = () => {
      resolve({ file, compressedSize: file.size, previewUrl: blobPreviewUrl });
    };
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) {
        resolve({ file, compressedSize: file.size, previewUrl: blobPreviewUrl });
        return;
      }

      // Small files under 500KB do not need heavy canvas re-compression
      if (file.size < 500 * 1024) {
        resolve({ file, compressedSize: file.size, previewUrl: dataUrl });
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1600;
          const MAX_HEIGHT = 1600;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob(
              (blob) => {
                if (blob) {
                  const compressedFile = new File([blob], file.name, {
                    type: 'image/jpeg',
                    lastModified: Date.now(),
                  });
                  resolve({
                    file: compressedFile,
                    compressedSize: blob.size,
                    previewUrl: dataUrl,
                  });
                } else {
                  resolve({ file, compressedSize: file.size, previewUrl: dataUrl });
                }
              },
              'image/jpeg',
              0.85
            );
          } else {
            resolve({ file, compressedSize: file.size, previewUrl: dataUrl });
          }
        } catch {
          resolve({ file, compressedSize: file.size, previewUrl: dataUrl });
        }
      };
      img.onerror = () => {
        resolve({ file, compressedSize: file.size, previewUrl: dataUrl });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
};

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChangeImages,
  onNext,
  onBack,
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleProcessFiles = useCallback(
    async (acceptedFiles: File[]) => {
      setErrorMsg(null);
      if (images.length + acceptedFiles.length > MAX_IMAGES) {
        setErrorMsg(`Maximum limit reached. You can upload up to ${MAX_IMAGES} photos only.`);
        return;
      }

      setIsCompressing(true);

      try {
        const newImages: LocalImageFile[] = [];
        for (const file of acceptedFiles) {
          const { file: compressedFile, compressedSize, previewUrl } = await compressImage(file);
          newImages.push({
            id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            file: compressedFile,
            previewUrl,
            compressedSize,
            originalSize: file.size,
          });
        }

        onChangeImages([...images, ...newImages]);
      } catch (err) {
        console.error('Image processing error:', err);
        setErrorMsg('Failed to process image files.');
      } finally {
        setIsCompressing(false);
      }
    },
    [images, onChangeImages]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleProcessFiles,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.heic'] },
    maxFiles: MAX_IMAGES - images.length,
    disabled: images.length >= MAX_IMAGES || isCompressing,
  });

  const handleRemoveImage = (id: string) => {
    const target = images.find((img) => img.id === id);
    if (target && target.previewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(target.previewUrl);
      } catch {}
    }
    onChangeImages(images.filter((img) => img.id !== id));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
          <Camera01Icon size={22} className="text-emerald-500" />
          Waste Photos & Inspection Media
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Upload clear photos of your material to speed up verification & factory dispatch (Max {MAX_IMAGES} images).
        </p>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-sm p-8 text-center transition-all cursor-pointer ${
          isDragActive
            ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-4 ring-emerald-500/10'
            : images.length >= MAX_IMAGES
            ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 cursor-not-allowed opacity-60'
            : 'border-zinc-300 dark:border-zinc-700 hover:border-emerald-400 dark:hover:border-emerald-600 bg-white dark:bg-zinc-900'
        }`}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
            {isCompressing ? (
              <RefreshIcon size={24} className="animate-spin" />
            ) : (
              <Upload01Icon size={24} />
            )}
          </div>

          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
              {isDragActive
                ? 'Drop photos here to upload...'
                : isCompressing
                ? 'Compressing photos for fast upload...'
                : images.length >= MAX_IMAGES
                ? 'Maximum 5 photos uploaded'
                : 'Drag & drop photos or click to browse'}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Supports JPG, PNG, WEBP & HEIC (Auto-compressed to high-res JPEG)
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-sm text-xs font-mono font-semibold text-zinc-600 dark:text-zinc-300">
            <span>Uploaded: {images.length} / {MAX_IMAGES} photos</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 rounded-sm flex items-center gap-2 text-xs text-red-700 dark:text-red-300 font-medium">
          <AlertCircleIcon size={16} className="text-red-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="space-y-2">
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono">
            Photo Previews & Compression Summary
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            <AnimatePresence>
              {images.map((img, index) => (
                <motion.div
                  key={img.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="relative group rounded-sm overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900 aspect-square"
                >
                  <img
                    src={img.previewUrl || (img.file ? URL.createObjectURL(img.file) : '')}
                    alt={`Preview ${index + 1}`}
                    onError={(e) => {
                      if (img.file) {
                        try {
                          (e.currentTarget as HTMLImageElement).src = URL.createObjectURL(img.file);
                        } catch {}
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />

                  {/* Badge */}
                  <span className="absolute top-2 left-2 bg-black/70 backdrop-blur-xs text-white text-[9px] font-mono px-1.5 py-0.5 rounded-xs">
                    #{index + 1}
                  </span>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.id)}
                    className="absolute top-2 right-2 w-7 h-7 bg-red-600/90 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-sm"
                    title="Remove Photo"
                  >
                    <Delete02Icon size={14} />
                  </button>

                  {/* Compression stats overlay */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2 text-white text-[10px] font-mono">
                    <div className="truncate font-semibold">{img.file.name}</div>
                    <div className="text-[9px] text-emerald-400 font-bold">
                      {formatFileSize(img.compressedSize)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Workflow Notice */}
      <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 rounded-sm flex items-start gap-2.5 text-xs text-blue-900 dark:text-blue-200">
        <InformationSquareIcon size={18} className="text-blue-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Enterprise Cloud Upload Notice:</span> Your photos are held locally during wizard navigation and uploaded directly to Cloudinary storage after listing creation is initialized in Step 6.
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-sm text-sm font-semibold transition-colors cursor-pointer"
        >
          Back
        </button>

        <button
          type="button"
          onClick={onNext}
          className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-sm text-sm font-semibold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 cursor-pointer"
        >
          Next: Pickup Location
          <CheckmarkCircle02Icon size={16} />
        </button>
      </div>
    </div>
  );
};
