import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import {
  Cancel01Icon,
  FilterIcon,
  Tick01Icon,
  RefreshIcon,
  Calendar01Icon,
} from 'hugeicons-react';
import { useCategories } from '../../hooks/useWaste';
import { Checkbox } from '../ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar } from '../ui/calendar';

export interface FilterOptions {
  statuses: string[];
  categoryId: number | null;
  minWeight: number;
  maxWeight: number;
  dateFrom: string;
  dateTo: string;
}

interface AdvancedFiltersSheetProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onApplyFilters: (filters: FilterOptions) => void;
  onResetFilters: () => void;
}

const ALL_STATUSES = [
  { id: 'draft', label: 'Draft' },
  { id: 'created', label: 'Created' },
  { id: 'requested', label: 'Driver Requested' },
  { id: 'scheduled', label: 'Pickup Scheduled' },
  { id: 'in_transit', label: 'In Transit' },
  { id: 'completed', label: 'Recycling Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export const AdvancedFiltersSheet: React.FC<AdvancedFiltersSheetProps> = ({
  isOpen,
  onClose,
  filters,
  onApplyFilters,
  onResetFilters,
}) => {
  const { data: categories = [] } = useCategories();
  const [localStatuses, setLocalStatuses] = useState<string[]>(filters.statuses || []);
  const [localCategory, setLocalCategory] = useState<number | null>(filters.categoryId);
  const [localMinWeight, setLocalMinWeight] = useState<number>(filters.minWeight ?? 0);
  const [localMaxWeight, setLocalMaxWeight] = useState<number>(filters.maxWeight ?? 1000);
  const [localDateFrom, setLocalDateFrom] = useState<string>(filters.dateFrom || '');
  const [localDateTo, setLocalDateTo] = useState<string>(filters.dateTo || '');

  useEffect(() => {
    if (isOpen) {
      setLocalStatuses(filters.statuses || []);
      setLocalCategory(filters.categoryId);
      setLocalMinWeight(filters.minWeight ?? 0);
      setLocalMaxWeight(filters.maxWeight ?? 1000);
      setLocalDateFrom(filters.dateFrom || '');
      setLocalDateTo(filters.dateTo || '');
    }
  }, [isOpen, filters]);

  const toggleStatus = (id: string) => {
    if (localStatuses.includes(id)) {
      setLocalStatuses(localStatuses.filter((s) => s !== id));
    } else {
      setLocalStatuses([...localStatuses, id]);
    }
  };

  const handleApply = () => {
    onApplyFilters({
      statuses: localStatuses,
      categoryId: localCategory,
      minWeight: localMinWeight,
      maxWeight: localMaxWeight,
      dateFrom: localDateFrom,
      dateTo: localDateTo,
    });
    onClose();
  };

  const handleReset = () => {
    setLocalStatuses([]);
    setLocalCategory(null);
    setLocalMinWeight(0);
    setLocalMaxWeight(1000);
    setLocalDateFrom('');
    setLocalDateTo('');
    onResetFilters();
    onClose();
  };

  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] overflow-hidden flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-xs"
        />

        {/* Sheet Content Drawer */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md bg-white dark:bg-zinc-900 h-full border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between z-10"
        >
          {/* Header */}
          <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FilterIcon size={20} className="text-emerald-500" />
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
                Advanced Listing Filters
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
            >
              <Cancel01Icon size={18} />
            </button>
          </div>

          {/* Form Controls Body */}
          <div className="p-6 space-y-6 overflow-y-auto flex-1">
            {/* Status Checkbox Group */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono">
                Listing Status Lifecycle
              </label>
              <div className="grid grid-cols-2 gap-2">
                {ALL_STATUSES.map((status) => {
                  const isChecked = localStatuses.includes(status.id);
                  return (
                    <label
                      key={status.id}
                      onClick={() => toggleStatus(status.id)}
                      className={`p-2.5 rounded-sm border text-xs font-semibold text-left flex items-center gap-2.5 transition-colors cursor-pointer select-none ${
                        isChecked
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                          : 'bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => toggleStatus(status.id)}
                      />
                      <span className="truncate">{status.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Category Filter (shadcn Select) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono">
                Waste Category Stream
              </label>
              <Select
                value={localCategory !== null ? String(localCategory) : 'all'}
                onValueChange={(val) => setLocalCategory(val === 'all' ? null : Number(val))}
              >
                <SelectTrigger className="w-full h-10 px-3.5 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-sm text-xs font-semibold text-zinc-900 dark:text-white">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="rounded-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 z-[100]">
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat: any) => (
                    <SelectItem key={cat.id} value={String(cat.id)}>
                      {cat.name} (+{cat.reward_rate_per_kg || 100} pts/kg)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Weight Range Sliders */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-zinc-700 dark:text-zinc-300 uppercase">
                  Weight Range (KG)
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  {localMinWeight} - {localMaxWeight} KG
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-zinc-400 font-mono block mb-1">Min Weight:</span>
                  <input
                    type="number"
                    value={localMinWeight}
                    onChange={(e) => setLocalMinWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-sm text-xs font-mono text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 font-mono block mb-1">Max Weight:</span>
                  <input
                    type="number"
                    value={localMaxWeight}
                    onChange={(e) => setLocalMaxWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-sm text-xs font-mono text-zinc-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Date Range Picker (shadcn Calendar + Popover) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono">
                Submission Date Range
              </label>
              <div className="grid grid-cols-2 gap-3">
                {/* From Date */}
                <div>
                  <span className="text-[10px] text-zinc-400 font-mono block mb-1">From Date:</span>
                  <Popover>
                    <PopoverTrigger className="w-full h-9 flex items-center justify-between px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-sm text-xs font-mono text-zinc-900 dark:text-white cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                      <span>
                        {localDateFrom
                          ? format(new Date(localDateFrom + 'T00:00:00'), 'dd-MM-yyyy')
                          : 'dd - mm - yyyy'}
                      </span>
                      <Calendar01Icon size={14} className="text-zinc-400 shrink-0" />
                    </PopoverTrigger>
                    <PopoverContent className="p-0 w-auto rounded-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl" align="start">
                      <Calendar
                        mode="single"
                        selected={localDateFrom ? new Date(localDateFrom + 'T00:00:00') : undefined}
                        onSelect={(date) => {
                          if (date) {
                            setLocalDateFrom(format(date, 'yyyy-MM-dd'));
                          } else {
                            setLocalDateFrom('');
                          }
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* To Date */}
                <div>
                  <span className="text-[10px] text-zinc-400 font-mono block mb-1">To Date:</span>
                  <Popover>
                    <PopoverTrigger className="w-full h-9 flex items-center justify-between px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-sm text-xs font-mono text-zinc-900 dark:text-white cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                      <span>
                        {localDateTo
                          ? format(new Date(localDateTo + 'T00:00:00'), 'dd-MM-yyyy')
                          : 'dd - mm - yyyy'}
                      </span>
                      <Calendar01Icon size={14} className="text-zinc-400 shrink-0" />
                    </PopoverTrigger>
                    <PopoverContent className="p-0 w-auto rounded-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl" align="start">
                      <Calendar
                        mode="single"
                        selected={localDateTo ? new Date(localDateTo + 'T00:00:00') : undefined}
                        onSelect={(date) => {
                          if (date) {
                            setLocalDateTo(format(date, 'yyyy-MM-dd'));
                          } else {
                            setLocalDateTo('');
                          }
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 bg-zinc-50 dark:bg-zinc-900/80">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-sm text-xs font-semibold hover:bg-zinc-100 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshIcon size={14} /> Reset
            </button>

            <button
              type="button"
              onClick={handleApply}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-sm text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Tick01Icon size={16} /> Apply Filters
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
