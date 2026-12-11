import React from 'react';
import { Card } from '../../ui/card';
import { UserIcon, ShieldKeyIcon } from 'hugeicons-react';
import { Badge } from '../../ui/badge';

interface OwnerInformationCardProps {
  user?: any;
}

export const OwnerInformationCard: React.FC<OwnerInformationCardProps> = ({ user }) => {
  const name = user?.name || 'Verified Recycler Partner';
  const role = (user?.role || 'user').toUpperCase();

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <UserIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Verified Waste Listing Owner Profile
        </h3>
      </div>

      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center border border-emerald-500/40 text-lg shrink-0">
          {name.substring(0, 2).toUpperCase()}
        </div>

        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h4 className="font-bold text-zinc-900 dark:text-white text-xs">{name}</h4>
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px]">
              <ShieldKeyIcon size={10} className="mr-0.5" /> {role} VERIFIED
            </Badge>
          </div>
          <p className="text-[11px] text-zinc-500 font-sans">
            Platform Member • 100% Fulfillment Rate • 4.9 ★ Rating
          </p>
        </div>
      </div>
    </Card>
  );
};
