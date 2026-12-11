import React from 'react';
import { AlertCircleIcon, RefreshIcon } from 'hugeicons-react';
import { Button } from '../ui/button';

interface WidgetErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const WidgetErrorState: React.FC<WidgetErrorStateProps> = ({
  title = 'Failed to load scheduling widget',
  message = 'An error occurred while retrieving logistics data from the server.',
  onRetry,
}) => {
  return (
    <div className="p-6 rounded-md bg-red-500/5 border border-red-500/20 text-center space-y-3 font-mono">
      <div className="w-10 h-10 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
        <AlertCircleIcon size={20} />
      </div>
      <div className="space-y-1">
        <h4 className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wide">
          {title}
        </h4>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
          {message}
        </p>
      </div>
      {onRetry && (
        <Button
          onClick={onRetry}
          variant="outline"
          size="sm"
          className="border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-bold font-mono cursor-pointer"
        >
          <RefreshIcon size={14} className="mr-1.5" /> Retry
        </Button>
      )}
    </div>
  );
};
