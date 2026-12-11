import React from 'react';
import { AlertCircleIcon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface EmergencyBannerProps {
  emergencyMessage?: string;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({ emergencyMessage }) => {
  if (!emergencyMessage) return null;

  return (
    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-md flex items-center justify-between text-red-600 dark:text-red-400 font-mono text-xs">
      <div className="flex items-center space-x-2">
        <AlertCircleIcon size={16} />
        <span>ALERT: {emergencyMessage}</span>
      </div>
      <Button
        onClick={() => toast.success('Connecting to dispatch support line...')}
        variant="outline"
        size="sm"
        className="h-7 text-[10px] border-red-500/30 text-red-600 dark:text-red-400 font-bold"
      >
        Contact Support
      </Button>
    </div>
  );
};
