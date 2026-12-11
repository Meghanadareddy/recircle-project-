import React from 'react';
import { ShieldKeyIcon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

export const SecurityCard: React.FC = () => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <ShieldKeyIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Account Security & Credentials
        </h3>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-2.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div>
            <span className="font-bold text-zinc-900 dark:text-white text-xs block">Two-Factor Authentication</span>
            <span className="text-[10px] text-zinc-500">OTP & Password Auth Active</span>
          </div>
          <CheckmarkCircle02Icon size={16} className="text-emerald-500" />
        </div>

        <div className="flex items-center justify-between p-2.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div>
            <span className="font-bold text-zinc-900 dark:text-white text-xs block">Last Password Update</span>
            <span className="text-[10px] text-zinc-500">12 Days Ago (Strong standard)</span>
          </div>
          <Button
            onClick={() => toast.success('Password update link sent to email.')}
            variant="outline"
            size="sm"
            className="h-7 text-[10px] border-zinc-200 dark:border-zinc-800 font-bold"
          >
            Change Password
          </Button>
        </div>
      </div>
    </Card>
  );
};
