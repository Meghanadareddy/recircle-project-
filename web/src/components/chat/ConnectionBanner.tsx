import React from 'react';
import { Wifi01Icon } from 'hugeicons-react';

interface ConnectionBannerProps {
  isConnected: boolean;
}

export const ConnectionBanner: React.FC<ConnectionBannerProps> = ({ isConnected }) => {
  if (isConnected) return null;

  return (
    <div className="py-1.5 px-3 bg-amber-500/10 border-b border-amber-500/20 text-amber-600 dark:text-amber-400 text-center text-xs font-mono flex items-center justify-center space-x-2">
      <Wifi01Icon size={14} className="animate-pulse" />
      <span>WebSocket disconnected. Falling back to real-time HTTP polling...</span>
    </div>
  );
};
