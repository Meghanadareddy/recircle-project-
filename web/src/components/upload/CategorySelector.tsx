import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Recycle01Icon,
  Search01Icon,
  Tick01Icon,
  PackageIcon,
  Leaf01Icon,
  AlertCircleIcon,
  SparklesIcon,
} from 'hugeicons-react';
import { useCategories } from '../../hooks/useWaste';

export interface Category {
  id: number;
  name: string;
  code?: string;
  slug?: string;
  description?: string;
  reward_rate?: number | string;
  reward_rate_per_kg?: number;
  accepted_items?: string[];
  icon_name?: string;
}

interface CategorySelectorProps {
  selectedCategoryId: number | null;
  onSelectCategory: (category: Category) => void;
}

const CATEGORY_ICON_MAP: { [key: string]: React.ElementType } = {
  plastic: Recycle01Icon,
  paper: PackageIcon,
  metal: PackageIcon,
  glass: Leaf01Icon,
  'e-waste': SparklesIcon,
  organic: Leaf01Icon,
  other: PackageIcon,
};

const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'Plastic',
    code: 'plastic',
    description: 'PET bottles, HDPE containers, plastic packaging & industrial polymers.',
    reward_rate_per_kg: 150,
    accepted_items: ['PET Bottles', 'Milk Jugs', 'Hard Plastics'],
  },
  {
    id: 2,
    name: 'Paper',
    code: 'paper',
    description: 'Cardboard boxes, office paper, newspapers & paper packaging.',
    reward_rate_per_kg: 80,
    accepted_items: ['Corrugated Boxes', 'Office Paper', 'Newspapers'],
  },
  {
    id: 3,
    name: 'Metal',
    code: 'metal',
    description: 'Aluminum cans, copper wiring, scrap iron, steel & brass fittings.',
    reward_rate_per_kg: 300,
    accepted_items: ['Aluminum Cans', 'Copper Wire', 'Scrap Metal'],
  },
  {
    id: 4,
    name: 'Glass',
    code: 'glass',
    description: 'Intact & crushed glass bottles, jars & beverage containers.',
    reward_rate_per_kg: 60,
    accepted_items: ['Glass Bottles', 'Jars', 'Window Glass'],
  },
  {
    id: 5,
    name: 'E-Waste',
    code: 'e-waste',
    description: 'Obsolete electronics, circuit boards, smartphones & computer hardware.',
    reward_rate_per_kg: 500,
    accepted_items: ['Laptops', 'PC Board', 'Batteries'],
  },
  {
    id: 6,
    name: 'Organic',
    code: 'organic',
    description: 'Compostable food waste, agricultural waste & green biomass.',
    reward_rate_per_kg: 40,
    accepted_items: ['Food Scrap', 'Garden Waste', 'Biomass'],
  },
];

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  selectedCategoryId,
  onSelectCategory,
}) => {
  const { data: categories = [], isLoading, isError, refetch } = useCategories();
  const [searchQuery, setSearchQuery] = useState('');

  const activeCategories = useMemo(() => {
    return categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  }, [categories]);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return activeCategories;
    const q = searchQuery.toLowerCase();
    return activeCategories.filter(
      (c: Category) =>
        c.name.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q))
    );
  }, [activeCategories, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <Recycle01Icon size={22} className="text-emerald-500" />
            Select Waste Category
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Choose the material type for accurate reward rate calculations & verified recycling paths.
          </p>
        </div>

        {/* Category Search Input */}
        <div className="relative w-full sm:w-72">
          <Search01Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories..."
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 bg-zinc-100 dark:bg-zinc-800/60 rounded-sm animate-pulse p-5 space-y-3">
              <div className="w-10 h-10 bg-zinc-200 dark:bg-zinc-700 rounded-sm" />
              <div className="w-3/4 h-5 bg-zinc-200 dark:bg-zinc-700 rounded-sm" />
              <div className="w-full h-4 bg-zinc-200 dark:bg-zinc-700 rounded-sm" />
              <div className="w-1/2 h-4 bg-zinc-200 dark:bg-zinc-700 rounded-sm" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="p-6 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 rounded-sm text-center space-y-3">
          <AlertCircleIcon size={32} className="text-red-500 mx-auto" />
          <h3 className="text-base font-bold text-red-900 dark:text-red-200">Failed to Load Categories</h3>
          <p className="text-xs text-red-600 dark:text-red-400 max-w-md mx-auto">
            Unable to connect to the backend category registry. Please check your connection and try again.
          </p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-sm text-xs font-semibold transition-colors cursor-pointer"
          >
            Retry Category Loading
          </button>
        </div>
      )}

      {/* Empty Search Results */}
      {!isLoading && !isError && filteredCategories.length === 0 && (
        <div className="p-8 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-sm text-center space-y-2">
          <PackageIcon size={36} className="text-zinc-400 mx-auto" />
          <h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-300">No Categories Found</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            No waste category matched your search term "{searchQuery}".
          </p>
        </div>
      )}

      {/* Categories Cards Grid */}
      {!isLoading && !isError && filteredCategories.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((category: Category) => {
            const isSelected = selectedCategoryId === category.id;
            const IconComponent =
              CATEGORY_ICON_MAP[category.name.toLowerCase()] || CATEGORY_ICON_MAP[category.code?.toLowerCase() || ''] || Recycle01Icon;

            const acceptedItems = category.accepted_items || [
              `${category.name} Containers`,
              `Clean ${category.name} Scrap`,
              `Bulk ${category.name} Materials`,
            ];

            return (
              <motion.button
                key={category.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectCategory(category)}
                className={`relative flex flex-col justify-between text-left p-5 rounded-sm border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-emerald-300 dark:hover:border-emerald-700/60 shadow-xs'
                }`}
              >
                {/* Selected Checkmark Badge */}
                {isSelected && (
                  <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                    <Tick01Icon size={14} strokeWidth={2.5} />
                  </div>
                )}

                <div>
                  {/* Icon & Reward Rate */}
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-10 h-10 rounded-sm flex items-center justify-center ${
                        isSelected
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      <IconComponent size={22} strokeWidth={2} />
                    </div>

                    <span
                      className={`text-xs font-mono font-bold px-2.5 py-1 rounded-sm ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40'
                      }`}
                    >
                      +{Number(category.reward_rate_per_kg ?? category.reward_rate ?? 100)} pts/kg
                    </span>
                  </div>

                  {/* Category Title & Description */}
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight mb-1">
                    {category.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-3">
                    {category.description || `Verified ${category.name} recycling stream.`}
                  </p>
                </div>

                {/* Accepted Items Tags */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                  <span className="text-[10px] uppercase font-mono font-bold text-zinc-400 dark:text-zinc-500 block mb-1.5">
                    Accepted Items:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {acceptedItems.slice(0, 3).map((item: string, idx: number) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};
