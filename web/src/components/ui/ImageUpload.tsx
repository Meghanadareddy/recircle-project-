import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Image02Icon, Cancel01Icon } from 'hugeicons-react';

interface ImageUploadProps {
  files: string[];
  onChange: (files: string[]) => void;
  maxFiles?: number;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ files, onChange, maxFiles = 3 }) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      acceptedFiles.slice(0, maxFiles - files.length).forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) {
            onChange([...files, reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    },
    [files, onChange, maxFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: maxFiles - files.length,
    disabled: files.length >= maxFiles,
  });

  const removeImage = (index: number) => {
    const next = [...files];
    next.splice(index, 1);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {files.length < maxFiles && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-sm p-6 text-center cursor-pointer transition-all ${
            isDragActive
              ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20'
              : 'border-zinc-300 dark:border-zinc-800 hover:border-emerald-400 bg-white dark:bg-zinc-900'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="p-3 rounded-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
              <Image02Icon size={24} />
            </div>
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {isDragActive ? 'Drop images here...' : 'Click or drag waste photos to upload'}
            </p>
            <span className="text-[11px] text-zinc-400">PNG, JPG or WebP up to 5MB (Max {maxFiles} images)</span>
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {files.map((url, idx) => (
            <div key={idx} className="relative group rounded-sm overflow-hidden border border-zinc-200 dark:border-zinc-800 aspect-square">
              <img src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1.5 right-1.5 p-1 rounded-sm bg-black/60 text-white hover:bg-red-600 transition-colors"
              >
                <Cancel01Icon size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
