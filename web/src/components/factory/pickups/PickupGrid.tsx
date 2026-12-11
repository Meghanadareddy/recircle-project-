import React from 'react';
import { PickupCard } from './PickupCard';
import type { PickupViewMode } from './PickupToolbar';

interface PickupGridProps {
  pickups: any[];
  viewMode: PickupViewMode;
}

export const PickupGrid: React.FC<PickupGridProps> = ({ pickups, viewMode }) => {
  if (viewMode === 'table' || viewMode === 'kanban') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono">
        {pickups.map((item, idx) => (
          <PickupCard key={idx} pickup={item} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono">
      {pickups.map((item, idx) => (
        <PickupCard key={idx} pickup={item} />
      ))}
    </div>
  );
};
