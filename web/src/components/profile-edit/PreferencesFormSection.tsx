import React from 'react';
import { Globe02Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

export const PreferencesFormSection: React.FC = () => {
  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <Globe02Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Regional Preferences & Localization
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Language</label>
          <Select defaultValue="en">
            <SelectTrigger className="h-9 text-xs font-mono border-zinc-200 dark:border-zinc-800">
              <SelectValue placeholder="English" />
            </SelectTrigger>
            <SelectContent font-mono text-xs>
              <SelectItem value="en">English (US/UK)</SelectItem>
              <SelectItem value="hi">Hindi (हिंदी)</SelectItem>
              <SelectItem value="mr">Marathi (मराठी)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Timezone</label>
          <Select defaultValue="ist">
            <SelectTrigger className="h-9 text-xs font-mono border-zinc-200 dark:border-zinc-800">
              <SelectValue placeholder="Asia/Kolkata (IST)" />
            </SelectTrigger>
            <SelectContent font-mono text-xs>
              <SelectItem value="ist">Asia/Kolkata (IST +5:30)</SelectItem>
              <SelectItem value="utc">UTC (Coordinated Universal Time)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Date Format</label>
          <Select defaultValue="dmy">
            <SelectTrigger className="h-9 text-xs font-mono border-zinc-200 dark:border-zinc-800">
              <SelectValue placeholder="DD/MM/YYYY" />
            </SelectTrigger>
            <SelectContent font-mono text-xs>
              <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
              <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  );
};
