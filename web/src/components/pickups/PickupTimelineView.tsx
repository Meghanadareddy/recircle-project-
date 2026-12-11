import React from 'react';
import { PickupTimelineCard } from './PickupTimelineCard';
import { EmptyPickupState } from './EmptyPickupState';

interface PickupTimelineViewProps {
  pickups: any[];
  onResetFilters?: () => void;
}

export const PickupTimelineView: React.FC<PickupTimelineViewProps> = ({
  pickups = [],
  onResetFilters,
}) => {
  if (pickups.length === 0) {
    return <EmptyPickupState onResetFilters={onResetFilters} />;
  }

  return (
    <div className="space-y-4 font-sans">
      {pickups.map((pickup) => (
        <PickupTimelineCard key={pickup.id} pickup={pickup} />
      ))}
    </div>
  );
};
