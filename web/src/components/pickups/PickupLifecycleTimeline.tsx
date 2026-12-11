import React from 'react';
import { RoleLifecycleTimeline } from './RoleLifecycleTimeline';

interface PickupLifecycleTimelineProps {
  pickup: any;
  role?: 'user' | 'factory' | 'admin';
  onOpenDialog?: () => void;
}

export const PickupLifecycleTimeline: React.FC<PickupLifecycleTimelineProps> = ({
  pickup,
  role,
  onOpenDialog,
}) => {
  return (
    <RoleLifecycleTimeline
      pickup={pickup}
      role={role}
      onOpenDialog={onOpenDialog}
    />
  );
};

export default PickupLifecycleTimeline;
