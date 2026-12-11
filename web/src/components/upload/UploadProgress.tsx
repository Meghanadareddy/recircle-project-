import React from 'react';
import { motion } from 'framer-motion';
import { Loading03Icon, CheckmarkCircle02Icon, CloudUploadIcon } from 'hugeicons-react';
import type { LocalImageFile } from './ImageUploader';

interface UploadProgressProps {
  images: LocalImageFile[];
  currentProgress: number; // 0 to 100
  statusText: string;
}

export const UploadProgress: React.FC<UploadProgressProps> = ({
  images,
  currentProgress,
  statusText,
}) => {
  return (
    <div className="p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl max-w-lg mx-auto text-center space-y-6">
      <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
        <CloudUploadIcon size={32} className="animate-bounce" />
      </div>

      <div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
          Publishing Waste Listing & Uploading Media
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{statusText}</p>
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-mono font-bold text-zinc-600 dark:text-zinc-300">
          <span>Overall Upload</span>
          <span className="text-emerald-600 dark:text-emerald-400">{Math.round(currentProgress)}%</span>
        </div>
        <div className="w-full h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-200 dark:border-zinc-800">
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${currentProgress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Individual File Indicators */}
      {images.length > 0 && (
        <div className="space-y-2 text-left pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <span className="text-[10px] uppercase font-mono font-bold text-zinc-400 dark:text-zinc-500">
            Image Upload Stream ({images.length} files)
          </span>

          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {images.map((img) => (
              <div
                key={img.id}
                className="flex items-center justify-between p-2 rounded bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 text-xs"
              >
                <div className="flex items-center gap-2 truncate pr-2">
                  <div className="w-6 h-6 rounded-sm bg-zinc-200 dark:bg-zinc-700 overflow-hidden shrink-0">
                    <img
                      src={img.previewUrl || (img.file ? URL.createObjectURL(img.file) : '')}
                      alt=""
                      onError={(e) => {
                        if (img.file) {
                          try {
                            (e.currentTarget as HTMLImageElement).src = URL.createObjectURL(img.file);
                          } catch {}
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="truncate text-zinc-700 dark:text-zinc-300 font-mono text-[11px]">
                    {img.file.name}
                  </span>
                </div>

                {currentProgress >= 100 ? (
                  <CheckmarkCircle02Icon size={16} className="text-emerald-500 shrink-0" />
                ) : (
                  <Loading03Icon size={14} className="text-emerald-500 animate-spin shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
