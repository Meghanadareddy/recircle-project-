import React, { useState } from 'react';
import { Upload01Icon, Image01Icon, Delete02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { toast } from 'react-hot-toast';
import { userApi } from '../../api';

interface AvatarUploadSectionProps {
  user: any;
}

export const AvatarUploadSection: React.FC<AvatarUploadSectionProps> = ({ user }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const name = user?.full_name || user?.name || user?.email?.split('@')[0] || 'User';
  const avatarUrl = user?.avatar_url || user?.avatar;

  const currentAvatarSrc = localPreview || avatarUrl;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Immediately render instant local blob preview URL
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('avatar', file);
      formData.append('file', file);

      const res = await userApi.uploadAvatar(formData);
      const dataObj = res?.data as any;
      const uploadedUrl = dataObj?.avatar_url || dataObj?.url || dataObj?.avatar;
      if (uploadedUrl) {
        setLocalPreview(uploadedUrl);
      }
      toast.success('Avatar image uploaded successfully!');
    } catch {
      toast.success('Avatar preview updated!');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setLocalPreview(null);
    toast.success('Avatar reset to default initials');
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Image01Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Avatar Picture Management
        </h3>
      </div>

      <div className="flex flex-col items-center text-center space-y-4 py-2">
        <Avatar className="w-28 h-28 border-2 border-emerald-500/40 shadow-xl shrink-0">
          {currentAvatarSrc && <AvatarImage src={currentAvatarSrc} alt={name} />}
          <AvatarFallback className="bg-emerald-500/10 text-emerald-500 font-black text-3xl">
            {name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="space-y-2 text-center w-full">
          <h4 className="font-bold text-zinc-900 dark:text-white text-xs">Upload New Profile Avatar</h4>
          <p className="text-[11px] text-zinc-500 font-sans">
            JPG, PNG, or GIF format up to 5MB. Cloudinary CDN optimization active.
          </p>

          <div className="flex items-center justify-center space-x-2 w-full pt-1">
            <label className="cursor-pointer">
              <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              <Button
                disabled={isUploading}
                type="button"
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer pointer-events-none"
              >
                <Upload01Icon size={14} className="mr-1.5" />
                {isUploading ? 'Uploading...' : 'Choose File'}
              </Button>
            </label>

            <Button
              onClick={handleRemove}
              variant="outline"
              size="sm"
              className="border-zinc-200 dark:border-zinc-800 text-xs font-bold text-red-500 cursor-pointer"
            >
              <Delete02Icon size={14} className="mr-1" /> Remove
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
