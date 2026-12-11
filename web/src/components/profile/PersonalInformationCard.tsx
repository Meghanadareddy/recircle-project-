import React from 'react';
import { UserIcon, Mail01Icon, CallIcon, Location01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface PersonalInformationCardProps {
  user: any;
}

export const PersonalInformationCard: React.FC<PersonalInformationCardProps> = ({ user }) => {
  const nameText = typeof user?.full_name === 'string'
    ? user.full_name
    : (typeof user?.name === 'string' ? user.name : 'User');

  const emailText = typeof user?.email === 'string' ? user.email : 'Not provided';

  const phoneText = typeof user?.phone_number === 'string'
    ? user.phone_number
    : (typeof user?.phone === 'string' ? user.phone : 'Not provided');

  const addressText = typeof user?.address === 'string'
    ? user.address
    : (typeof user?.address === 'object' && user?.address !== null
      ? (user.address.address || 'Not provided')
      : 'Not provided');

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <UserIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Personal Information
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Full Name</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs">{nameText}</p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Email Address</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs flex items-center">
            <Mail01Icon size={12} className="mr-1 text-emerald-500 inline shrink-0" />
            {emailText}
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Phone Contact</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs flex items-center">
            <CallIcon size={12} className="mr-1 text-emerald-500 inline shrink-0" />
            {phoneText}
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase block">Primary Address</span>
          <p className="font-bold text-zinc-900 dark:text-white text-xs flex items-center">
            <Location01Icon size={12} className="mr-1 text-emerald-500 inline shrink-0" />
            {addressText}
          </p>
        </div>
      </div>
    </Card>
  );
};
