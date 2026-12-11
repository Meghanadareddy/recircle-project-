import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../../api';

// Components
import { CategoriesHeader } from '../../components/categories/CategoriesHeader';
import { CategoryStats } from '../../components/categories/CategoryStats';
import { CategoryToolbar } from '../../components/categories/CategoryToolbar';
import { CategoryFiltersSheet } from '../../components/categories/CategoryFiltersSheet';
import { CategoryCarousel } from '../../components/categories/CategoryCarousel';
import { CategoryGrid } from '../../components/categories/CategoryGrid';
import { CategoryList } from '../../components/categories/CategoryList';
import { CategoryDetailsDialog } from '../../components/categories/CategoryDetailsDialog';
import { RecyclingGuidelines } from '../../components/categories/RecyclingGuidelines';
import { SustainabilityInsights } from '../../components/categories/SustainabilityInsights';
import { EmptyCategories, CategoriesSkeleton } from '../../components/categories/EmptyCategories';

export const WasteCategories: React.FC = () => {
  const { data: categoriesData, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.getCategories(),
    staleTime: 10 * 60 * 1000, // 10 minutes cache
  });

  const categories = Array.isArray(categoriesData?.data)
    ? categoriesData.data
    : Array.isArray(categoriesData)
    ? categoriesData
    : [];

  // State Management
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('popular');
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [minReward, setMinReward] = useState(0);
  const [selectedDetailsCategory, setSelectedDetailsCategory] = useState<any | null>(null);

  // Filtering & Sorting Logic
  const filteredCategories = useMemo(() => {
    let result = [...categories];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.description && c.description.toLowerCase().includes(q))
      );
    }

    // Minimum Reward filter
    if (minReward > 0) {
      result = result.filter((c) => (c.reward_points_per_kg || 100) >= minReward);
    }

    // Material type checkboxes
    if (selectedTypes.length > 0) {
      result = result.filter((c) =>
        selectedTypes.some((t) => c.name.toLowerCase().includes(t.toLowerCase()))
      );
    }

    // Sort logic
    if (sortBy === 'highest_rewards') {
      result.sort((a, b) => (b.reward_points_per_kg || 0) - (a.reward_points_per_kg || 0));
    } else if (sortBy === 'name_asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [categories, searchQuery, minReward, selectedTypes, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setMinReward(0);
    setSortBy('popular');
  };

  if (isLoading) {
    return <CategoriesSkeleton />;
  }

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header */}
      <CategoriesHeader />

      {/* 2. Key Statistics */}
      <CategoryStats totalCount={categories.length} />

      {/* 3. Featured Categories Carousel */}
      <CategoryCarousel categories={categories} />

      {/* 4. Sticky Search & Filter Toolbar */}
      <CategoryToolbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        viewMode={viewMode}
        setViewMode={setViewMode}
        sortBy={sortBy}
        setSortBy={setSortBy}
        onOpenFilters={() => setIsFilterSheetOpen(true)}
      />

      {/* 5. Categories Grid / List View */}
      {filteredCategories.length === 0 ? (
        <EmptyCategories onReset={handleResetFilters} />
      ) : viewMode === 'grid' ? (
        <CategoryGrid
          categories={filteredCategories}
          onSelectDetails={(cat) => setSelectedDetailsCategory(cat)}
        />
      ) : (
        <CategoryList
          categories={filteredCategories}
          onSelectDetails={(cat) => setSelectedDetailsCategory(cat)}
        />
      )}

      {/* 6. Recycling Guidelines Accordion */}
      <RecyclingGuidelines />

      {/* 7. Sustainability Impact Formula Insights */}
      <SustainabilityInsights />

      {/* Filter Sheet Modal */}
      <CategoryFiltersSheet
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        selectedTypes={selectedTypes}
        setSelectedTypes={setSelectedTypes}
        minReward={minReward}
        setMinReward={setMinReward}
        onReset={handleResetFilters}
      />

      {/* Category Details Dialog Modal */}
      <CategoryDetailsDialog
        category={selectedDetailsCategory}
        onClose={() => setSelectedDetailsCategory(null)}
      />
    </div>
  );
};

export default WasteCategories;
