import React from 'react';
import { Card } from '../../ui/card';
import { UserIcon, ShieldKeyIcon, Mail01Icon, CallIcon } from 'hugeicons-react';
import { Badge } from '../../ui/badge';

interface CustomerInformationCardProps {
  user?: any;
}

export const CustomerInformationCard: React.FC<CustomerInformationCardProps> = ({ user }) => {
  const rawName = typeof user?.name === 'string' ? user.name : (typeof user === 'string' ? user : '');
  const name = rawName.trim() || 'Verified Recycler Partner';
  const role = typeof user?.role === 'string' ? user.role.toUpperCase() : 'USER';
  const email = typeof user?.email === 'string' ? user.email : 'N/A';
  const phone = typeof user?.phone === 'string' ? user.phone : 'N/A';

  const avatarInitials = name.substring(0, 2).toUpperCase();

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <UserIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Client Partner Information
        </h3>
      </div>

      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center border border-emerald-500/40 text-lg shrink-0">
          {avatarInitials}
        </div>

        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h4 className="font-bold text-zinc-900 dark:text-white text-xs">{name}</h4>
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px]">
              <ShieldKeyIcon size={10} className="mr-0.5" /> {role} VERIFIED
            </Badge>
          </div>
          <div className="flex flex-col gap-0.5 text-[11px] text-zinc-500 font-sans">
            <span className="flex items-center gap-1.5"><Mail01Icon size={12} className="text-zinc-400" /> {email}</span>
            {phone !== 'N/A' && <span className="flex items-center gap-1.5"><CallIcon size={12} className="text-zinc-400" /> {phone}</span>}
          </div>
        </div>
      </div>
    </Card>
  );
};
