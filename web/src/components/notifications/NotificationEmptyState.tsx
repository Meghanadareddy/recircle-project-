import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Notification01Icon, ArrowRight01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';

export const NotificationEmptyState: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="p-8 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-3 font-mono my-8">
      <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
        <Notification01Icon size={24} />
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
          You're All Caught Up!
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
          There are no unread notifications or critical alerts in your activity center inbox right now.
        </p>
      </div>
      <Button
        onClick={() => navigate('/dashboard')}
        variant="outline"
        size="sm"
        className="border-zinc-200 dark:border-zinc-800 text-xs font-bold font-mono cursor-pointer"
      >
        Return to Dashboard <ArrowRight01Icon size={14} className="ml-1.5" />
      </Button>
    </div>
  );
};
