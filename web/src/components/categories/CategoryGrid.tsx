import React from 'react';
import { CategoryCard } from './CategoryCard';

interface CategoryGridProps {
  categories: any[];
  onSelectDetails: (cat: any) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ categories, onSelectDetails }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} onSelectDetails={onSelectDetails} />
      ))}
    </div>
  );
};
