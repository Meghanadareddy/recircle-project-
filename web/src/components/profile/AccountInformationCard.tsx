import React from 'react';
import { ShieldKeyIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface AccountInformationCardProps {
  user: any;
}

export const AccountInformationCard: React.FC<AccountInformationCardProps> = ({ user }) => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <ShieldKeyIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          SaaS Account Metadata
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">User Unique ID</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs">USR-{user?.id ? String(user.id).slice(0, 8).toUpperCase() : 'VERIFIED'}-2026</p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Account Role</span>
          <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-500">
            {(user?.role || 'user').toUpperCase()}
          </Badge>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Registration Date</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs">
            {user?.created_at ? new Date(user.created_at).toLocaleDateString('default', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Verified Account'}
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Account Status</span>
          <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px]">
            {user?.is_active === false ? 'PENDING' : 'ACTIVE & VERIFIED'}
          </Badge>
        </div>
      </div>
    </Card>
  );
};
