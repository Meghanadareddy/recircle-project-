import React from 'react';
import { AlertCircleIcon, Delete02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

export const DangerZoneSection: React.FC = () => {
  return (
    <Card className="p-5 bg-red-500/5 border border-red-500/30 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-red-500/20 pb-3 text-red-600 dark:text-red-400">
        <AlertCircleIcon size={18} />
        <h3 className="text-sm font-bold tracking-tight uppercase">
          Danger Zone
        </h3>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-red-600 dark:text-red-400 text-xs">Deactivate SaaS User Account</h4>
          <p className="text-[11px] text-zinc-500 font-sans">
            Permanently soft-delete your profile, wallet escrow access, and active listings.
          </p>
        </div>

        <Button
          onClick={() => toast.error('Account deactivation requires super-admin approval.')}
          variant="outline"
          size="sm"
          className="border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10 font-bold text-xs shrink-0 cursor-pointer"
        >
          <Delete02Icon size={14} className="mr-1.5" /> Deactivate Account
        </Button>
      </div>
    </Card>
  );
};
