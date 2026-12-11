import React from 'react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { FilterIcon, RefreshIcon } from 'hugeicons-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';

interface MarketplaceFilterSidebarProps {
  category: string;
  onCategoryChange: (cat: string) => void;
  radius: string;
  onRadiusChange: (rad: string) => void;
  onReset: () => void;
}

export const MarketplaceFilterSidebar: React.FC<MarketplaceFilterSidebarProps> = ({
  category,
  onCategoryChange,
  radius,
  onRadiusChange,
  onReset,
}) => {
  return (
    <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <FilterIcon size={16} className="text-emerald-500" />
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
            Marketplace Filters
          </h3>
        </div>
        <Button
          onClick={onReset}
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-[10px] text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          <RefreshIcon size={12} className="mr-1" /> Reset
        </Button>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Waste Category</label>
          <Select value={category} onValueChange={(val) => onCategoryChange(val || 'all')}>
            <SelectTrigger className="h-9 text-xs font-mono border-zinc-200 dark:border-zinc-800">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent font-mono text-xs>
              <SelectItem value="all">All Material Categories</SelectItem>
              <SelectItem value="Plastic">PET & HDPE Plastics</SelectItem>
              <SelectItem value="Paper">Paper & Cardboard</SelectItem>
              <SelectItem value="Metal">Aluminium & Copper Metals</SelectItem>
              <SelectItem value="Glass">Glass Bottles & Vials</SelectItem>
              <SelectItem value="E-Waste">Electronics & E-Waste</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Maximum Radius</label>
          <Select value={radius} onValueChange={(val) => onRadiusChange(val || '25')}>
            <SelectTrigger className="h-9 text-xs font-mono border-zinc-200 dark:border-zinc-800">
              <SelectValue placeholder="25 KM Radius" />
            </SelectTrigger>
            <SelectContent font-mono text-xs>
              <SelectItem value="5">Within 5 KM</SelectItem>
              <SelectItem value="10">Within 10 KM</SelectItem>
              <SelectItem value="25">Within 25 KM</SelectItem>
              <SelectItem value="50">Within 50 KM</SelectItem>
              <SelectItem value="100">Within 100 KM</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  );
};
