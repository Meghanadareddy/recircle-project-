import React from 'react';
import { FactoryCard } from './FactoryCard';
import { FactoryListItem } from './FactoryListItem';
import { FactoryCompactCard } from './FactoryCompactCard';
import { NoFactoriesFound } from './NoFactoriesFound';
import type { ViewMode } from './FactoryResultsToolbar';

interface FactoryGridProps {
  factories: any[];
  viewMode: ViewMode;
  selectedFactoryId?: number | null;
  comparedIds?: number[];
  favoriteIds?: number[];
  onSelectFactory?: (factory: any) => void;
  onToggleCompare?: (factoryId: number) => void;
  onToggleFavorite?: (factoryId: number) => void;
  onRequestPickup?: (factory: any) => void;
  onResetFilters?: () => void;
  onExpandRadius?: () => void;
}

export const FactoryGrid: React.FC<FactoryGridProps> = ({
  factories = [],
  viewMode,
  selectedFactoryId,
  comparedIds = [],
  favoriteIds = [],
  onSelectFactory,
  onToggleCompare,
  onToggleFavorite,
  onRequestPickup,
  onResetFilters,
  onExpandRadius,
}) => {
  if (factories.length === 0) {
    return (
      <NoFactoriesFound
        onResetFilters={onResetFilters}
        onExpandRadius={onExpandRadius}
      />
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="space-y-3">
        {factories.map((f) => (
          <FactoryListItem
            key={f.id}
            factory={f}
            isSelected={f.id === selectedFactoryId}
            onSelect={() => onSelectFactory && onSelectFactory(f)}
            onRequestPickup={() => onRequestPickup && onRequestPickup(f)}
          />
        ))}
      </div>
    );
  }

  if (viewMode === 'compact') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {factories.map((f) => (
          <FactoryCompactCard
            key={f.id}
            factory={f}
            isSelected={f.id === selectedFactoryId}
            onSelect={() => onSelectFactory && onSelectFactory(f)}
          />
        ))}
      </div>
    );
  }

  // Default Grid View (3 cols)
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {factories.map((f) => (
        <FactoryCard
          key={f.id}
          factory={f}
          isSelected={f.id === selectedFactoryId}
          isCompared={comparedIds.includes(f.id)}
          isFavorite={favoriteIds.includes(f.id)}
          onSelect={() => onSelectFactory && onSelectFactory(f)}
          onToggleCompare={() => onToggleCompare && onToggleCompare(f.id)}
          onToggleFavorite={() => onToggleFavorite && onToggleFavorite(f.id)}
          onRequestPickup={() => onRequestPickup && onRequestPickup(f)}
        />
      ))}
    </div>
  );
};
