import React from 'react';
import { UserIcon, Edit01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

export const ProfileEmptyState: React.FC = () => {
  return (
    <div className="p-8 rounded-md bg-emerald-500/5 border border-dashed border-emerald-500/30 text-center space-y-3 font-mono my-8">
      <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
        <UserIcon size={24} />
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
          Complete Your SaaS Account Profile
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
          Your profile completion is at 85%. Add your organization address and pickup preferences to reach 100%.
        </p>
      </div>
      <Button
        onClick={() => toast.success('Opening profile editor modal...')}
        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono cursor-pointer"
      >
        <Edit01Icon size={14} className="mr-1.5" /> Complete Profile Details
      </Button>
    </div>
  );
};
