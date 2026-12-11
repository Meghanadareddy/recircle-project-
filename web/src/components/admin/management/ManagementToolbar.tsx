import React from 'react';
import { Search01Icon, UserIcon, FactoryIcon } from 'hugeicons-react';
import { Input } from '../../ui/input';
import { Button } from '../../ui/button';

export type ManagementTab = 'users' | 'factories';

interface ManagementToolbarProps {
  activeTab: ManagementTab;
  onTabChange: (tab: ManagementTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const ManagementToolbar: React.FC<ManagementToolbarProps> = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 font-mono text-xs border-b border-zinc-200 dark:border-zinc-800 pb-3">
      {/* Tab Selector */}
      <div className="flex items-center space-x-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 rounded border border-zinc-200 dark:border-zinc-800">
        <Button
          onClick={() => onTabChange('users')}
          variant={activeTab === 'users' ? 'default' : 'ghost'}
          size="sm"
          className={`h-8 px-3 text-xs font-bold cursor-pointer ${
            activeTab === 'users' ? 'bg-emerald-600 text-white' : 'text-zinc-400'
          }`}
        >
          <UserIcon size={14} className="mr-1.5" /> Users Management
        </Button>

        <Button
          onClick={() => onTabChange('factories')}
          variant={activeTab === 'factories' ? 'default' : 'ghost'}
          size="sm"
          className={`h-8 px-3 text-xs font-bold cursor-pointer ${
            activeTab === 'factories' ? 'bg-emerald-600 text-white' : 'text-zinc-400'
          }`}
        >
          <FactoryIcon size={14} className="mr-1.5" /> Factory Verification Desk
        </Button>
      </div>

      {/* Search Input */}
      <div className="relative min-w-[280px]">
        <Search01Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
        <Input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`Search ${activeTab === 'users' ? 'users by name or email...' : 'factories by name or owner...'}`}
          className="pl-9 h-10 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-xs font-mono"
        />
      </div>
    </div>
  );
};
