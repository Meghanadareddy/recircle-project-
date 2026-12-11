import React from 'react';
import { Search01Icon } from 'hugeicons-react';
import { Input } from '../../ui/input';

interface MarketplaceSearchProps {
  value: string;
  onChange: (val: string) => void;
}

export const MarketplaceSearch: React.FC<MarketplaceSearchProps> = ({ value, onChange }) => {
  return (
    <div className="relative font-mono text-xs">
      <Search01Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search waste listings by title, category, city, or pickup ID..."
        className="pl-9 h-11 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-xs font-mono"
      />
    </div>
  );
};
