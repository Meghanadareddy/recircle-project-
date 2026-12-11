import React from 'react';
import { UserIcon, Mail01Icon, CallIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Input } from '../ui/input';

interface PersonalInfoFormSectionProps {
  formState: { name: string; phone: string; email: string };
  onChange: (field: string, value: string) => void;
}

export const PersonalInfoFormSection: React.FC<PersonalInfoFormSectionProps> = ({
  formState,
  onChange,
}) => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <UserIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Personal Information Settings
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div className="space-y-1.5 min-w-0">
          <label className="text-[10px] text-zinc-400 uppercase font-bold flex items-center h-5 gap-1.5">
            <UserIcon size={13} className="text-emerald-500 shrink-0" />
            <span>Full Display Name</span>
          </label>
          <Input
            value={formState.name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="Enter full name..."
            className="h-10 text-xs font-mono bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 w-full"
          />
        </div>

        <div className="space-y-1.5 min-w-0">
          <label className="text-[10px] text-zinc-400 uppercase font-bold flex items-center h-5 gap-1.5 truncate">
            <Mail01Icon size={13} className="text-emerald-500 shrink-0" />
            <span className="truncate">Email Address (Read-Only)</span>
          </label>
          <Input
            value={formState.email}
            disabled
            className="h-10 text-xs font-mono bg-zinc-100 dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-200 opacity-90 w-full truncate cursor-not-allowed"
          />
        </div>

        <div className="space-y-1.5 md:col-span-2 min-w-0">
          <label className="text-[10px] text-zinc-400 uppercase font-bold flex items-center h-5 gap-1.5">
            <CallIcon size={13} className="text-emerald-500 shrink-0" />
            <span>Phone Contact Number</span>
          </label>
          <Input
            value={formState.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="+91 98765 43210"
            className="h-10 text-xs font-mono bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 w-full"
          />
        </div>
      </div>
    </Card>
  );
};
