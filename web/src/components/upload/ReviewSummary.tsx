import React from 'react';
import {
  Recycle01Icon,
  PackageIcon,
  Camera01Icon,
  Location01Icon,
  SparklesIcon,
  PencilEdit02Icon,
  CheckmarkCircle02Icon,
  SecurityCheckIcon,
} from 'hugeicons-react';
import type { Category } from './CategorySelector';
import type { WasteDetailsFormData } from './WasteDetailsForm';
import type { LocalImageFile } from './ImageUploader';
import type { PickupLocationData } from './LocationPicker';

interface ReviewSummaryProps {
  category: Category;
  details: WasteDetailsFormData;
  images: LocalImageFile[];
  location: PickupLocationData;
  onEditStep: (stepId: number) => void;
  onSubmit: () => void;
  onBack: () => void;
  isSubmitting: boolean;
  submitError?: string | null;
}

export const ReviewSummary: React.FC<ReviewSummaryProps> = ({
  category,
  details,
  images,
  location,
  onEditStep,
  onSubmit,
  onBack,
  isSubmitting,
  submitError,
}) => {
  const ratePerKg = Number(category.reward_rate_per_kg ?? category.reward_rate ?? 100);
  let normalizedKg = details.estimated_weight_kg;
  if (details.unit === 'LBS') normalizedKg *= 0.453592;
  if (details.unit === 'TONS') normalizedKg *= 1000;
  const totalPoints = Math.round(normalizedKg * ratePerKg);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
          <SecurityCheckIcon size={22} className="text-emerald-500" />
          Review & Confirm Waste Listing
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Verify all information before publishing your waste listing to verified recycling buyers & drivers.
        </p>
      </div>

      {/* Rewards Highlight Banner */}
      <div className="p-5 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/15 border border-emerald-300 dark:border-emerald-700/60 rounded-sm flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-sm bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/30">
            <SparklesIcon size={24} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-emerald-700 dark:text-emerald-300 tracking-wider">
              Total Verified Reward Points
            </span>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight">
              +{totalPoints.toLocaleString()} PTS
            </div>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300 block">
            {details.estimated_weight_kg} {details.unit}
          </span>
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
            {category.name} @ {ratePerKg} pts/kg
          </span>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="space-y-4">
        {/* Section 1: Category & Material */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
              <Recycle01Icon size={18} className="text-emerald-500" />
              1. Waste Category
            </div>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <PencilEdit02Icon size={14} /> Edit Category
            </button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-500 dark:text-zinc-400">Material Type:</span>
            <span className="font-bold text-zinc-900 dark:text-white">{category.name}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-500 dark:text-zinc-400">Reward Rate:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              +{ratePerKg} pts / kg
            </span>
          </div>
        </div>

        {/* Section 2: Waste Details */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
              <PackageIcon size={18} className="text-emerald-500" />
              2. Waste Details
            </div>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <PencilEdit02Icon size={14} /> Edit Details
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <span className="text-zinc-500 dark:text-zinc-400 block mb-0.5">Listing Title:</span>
              <span className="font-bold text-zinc-900 dark:text-white">{details.title}</span>
            </div>

            <div>
              <span className="text-zinc-500 dark:text-zinc-400 block mb-0.5">Description:</span>
              <span className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {details.description}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <div>
                <span className="text-zinc-500 dark:text-zinc-400 block">Weight / Volume:</span>
                <span className="font-mono font-bold text-zinc-900 dark:text-white">
                  {details.estimated_weight_kg} {details.unit}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 dark:text-zinc-400 block">Quantity / Items:</span>
                <span className="font-mono font-bold text-zinc-900 dark:text-white">
                  {details.quantity} units
                </span>
              </div>
            </div>

            {details.notes && (
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                <span className="text-zinc-500 dark:text-zinc-400 block">Access Notes:</span>
                <span className="text-zinc-700 dark:text-zinc-300">{details.notes}</span>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Photos */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
              <Camera01Icon size={18} className="text-emerald-500" />
              3. Attached Photos ({images.length})
            </div>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <PencilEdit02Icon size={14} /> Edit Photos
            </button>
          </div>

          {images.length > 0 ? (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="w-16 h-16 rounded-sm overflow-hidden border border-zinc-200 dark:border-zinc-800 shrink-0 bg-zinc-900"
                >
                  <img
                    src={img.previewUrl || (img.file ? URL.createObjectURL(img.file) : '')}
                    alt={`Photo ${idx + 1}`}
                    onError={(e) => {
                      if (img.file) {
                        try {
                          (e.currentTarget as HTMLImageElement).src = URL.createObjectURL(img.file);
                        } catch {}
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-400 italic">No photos attached (optional)</p>
          )}
        </div>

        {/* Section 4: Pickup Location */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
              <Location01Icon size={18} className="text-emerald-500" />
              4. Pickup Address & Coordinates
            </div>
            <button
              type="button"
              onClick={() => onEditStep(4)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <PencilEdit02Icon size={14} /> Edit Location
            </button>
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="font-bold text-zinc-900 dark:text-white">{location.pickup_address}</p>
            <p className="text-zinc-500 dark:text-zinc-400">
              City: {location.pickup_city} {location.pickup_state ? `• ${location.pickup_state}` : ''}{' '}
              {location.pickup_pincode ? `• ${location.pickup_pincode}` : ''}
            </p>
            <p className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
              GPS: {location.pickup_latitude.toFixed(5)}° N, {location.pickup_longitude.toFixed(5)}° E
            </p>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {submitError && (
        <div className="p-4 rounded-sm bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 font-medium">
          {submitError}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-sm text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
        >
          Back
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-sm text-sm font-bold shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <CheckmarkCircle02Icon size={18} />
          Confirm & Create Listing
        </button>
      </div>
    </div>
  );
};
