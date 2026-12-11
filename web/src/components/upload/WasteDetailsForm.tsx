import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  PackageIcon,
  WeightIcon,
  SparklesIcon,
  Tick01Icon,
} from 'hugeicons-react';
import type { Category } from './CategorySelector';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

export const wasteDetailsSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters long')
    .max(100, 'Title cannot exceed 100 characters'),
  description: z
    .string()
    .min(10, 'Please provide a detailed description (at least 10 characters)')
    .max(1000, 'Description cannot exceed 1000 characters'),
  estimated_weight_kg: z
    .number()
    .min(0.5, 'Estimated weight must be at least 0.5 kg')
    .max(10000, 'Weight cannot exceed 10,000 kg'),
  unit: z.enum(['KG', 'LBS', 'TONS', 'PIECES']),
  quantity: z
    .number()
    .min(1, 'Quantity must be at least 1')
    .max(10000, 'Quantity cannot exceed 10,000 items'),
  notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
});

export type WasteDetailsFormData = z.infer<typeof wasteDetailsSchema>;

interface WasteDetailsFormProps {
  selectedCategory: Category;
  defaultValues?: Partial<WasteDetailsFormData>;
  onNext: (data: WasteDetailsFormData) => void;
  onBack: () => void;
}

export const WasteDetailsForm: React.FC<WasteDetailsFormProps> = ({
  selectedCategory,
  defaultValues,
  onNext,
  onBack,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<WasteDetailsFormData>({
    resolver: zodResolver(wasteDetailsSchema),
    defaultValues: {
      title: defaultValues?.title || '',
      description: defaultValues?.description || '',
      estimated_weight_kg: defaultValues?.estimated_weight_kg || 10,
      unit: defaultValues?.unit || 'KG',
      quantity: defaultValues?.quantity || 1,
      notes: defaultValues?.notes || '',
    },
  });

  const weight = watch('estimated_weight_kg') || 0;
  const unit = watch('unit') || 'KG';

  // Convert unit weight to KG for points calculation
  const normalizedKg = React.useMemo(() => {
    if (unit === 'LBS') return weight * 0.453592;
    if (unit === 'TONS') return weight * 1000;
    return weight;
  }, [weight, unit]);

  const ratePerKg = Number(selectedCategory.reward_rate_per_kg ?? selectedCategory.reward_rate ?? 100);
  const estimatedPoints = Math.round(normalizedKg * ratePerKg);

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-6">
      {/* Category Summary Header */}
      <div className="flex items-center justify-between p-4 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 rounded-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-emerald-500 text-white flex items-center justify-center font-bold">
            <PackageIcon size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-emerald-600 dark:text-emerald-400">
              Selected Category
            </span>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
              {selectedCategory.name}
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
        >
          Change Category
        </button>
      </div>

      {/* Title & Description Grid */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
            Listing Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('title')}
            placeholder="e.g., Clean HDPE Plastic Drums & Milk Containers"
            className="w-full px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
          {errors.title && (
            <p className="text-xs text-red-500 mt-1 font-medium">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
            Detailed Description <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            {...register('description')}
            placeholder="Describe the condition, cleanliness, sorting status, and origin of the waste materials..."
            className="w-full px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none"
          />
          {errors.description && (
            <p className="text-xs text-red-500 mt-1 font-medium">{errors.description.message}</p>
          )}
        </div>
      </div>

      {/* Weight, Unit & Quantity Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
            Estimated Weight <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <WeightIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="number"
              step="0.1"
              {...register('estimated_weight_kg', { valueAsNumber: true })}
              className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
          </div>
          {errors.estimated_weight_kg && (
            <p className="text-xs text-red-500 mt-1 font-medium">{errors.estimated_weight_kg.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
            Unit
          </label>
          <Select
            value={unit}
            onValueChange={(val) => setValue('unit', val as any)}
          >
            <SelectTrigger className="w-full h-[42px] px-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white font-mono">
              <SelectValue placeholder="Kilograms (KG)" />
            </SelectTrigger>
            <SelectContent className="rounded-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono">
              <SelectItem value="KG">Kilograms (KG)</SelectItem>
              <SelectItem value="LBS">Pounds (LBS)</SelectItem>
              <SelectItem value="TONS">Metric Tons (TONS)</SelectItem>
              <SelectItem value="PIECES">Pieces / Units</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
            Total Containers / Bundles
          </label>
          <input
            type="number"
            {...register('quantity', { valueAsNumber: true })}
            className="w-full px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
          {errors.quantity && (
            <p className="text-xs text-red-500 mt-1 font-medium">{errors.quantity.message}</p>
          )}
        </div>
      </div>

      {/* Additional Notes */}
      <div>
        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase font-mono mb-1.5">
          Access Instructions / Special Notes (Optional)
        </label>
        <input
          type="text"
          {...register('notes')}
          placeholder="e.g., Gate code #402, loaded on wooden pallets, loading dock available"
          className="w-full px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
        />
        {errors.notes && (
          <p className="text-xs text-red-500 mt-1 font-medium">{errors.notes.message}</p>
        )}
      </div>

      {/* Live Reward Calculation Summary Box */}
      <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10 border border-emerald-200 dark:border-emerald-800/60 rounded-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-emerald-500 text-white flex items-center justify-center shadow-sm">
            <SparklesIcon size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">
              Estimated Reward Points
            </span>
            <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
              +{estimatedPoints.toLocaleString()} PTS
            </div>
          </div>
        </div>

        <div className="text-right text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
          <span>Rate: {ratePerKg} pts/kg</span>
          <span className="block text-[10px] text-zinc-400 dark:text-zinc-500">
            Based on {normalizedKg.toFixed(1)} kg equivalent
          </span>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-sm text-sm font-semibold transition-colors cursor-pointer"
        >
          Back
        </button>

        <button
          type="submit"
          className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-sm text-sm font-semibold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 cursor-pointer"
        >
          Next: Upload Images
          <Tick01Icon size={16} />
        </button>
      </div>
    </form>
  );
};
