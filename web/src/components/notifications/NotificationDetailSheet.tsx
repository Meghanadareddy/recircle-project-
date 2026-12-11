import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Notification01Icon, ArrowRight01Icon } from 'hugeicons-react';
import { PriorityBadge } from './PriorityBadge';
import { useNavigate } from 'react-router-dom';

interface NotificationDetailSheetProps {
  isOpen: boolean;
  onClose: () => void;
  notification: any;
}

export const NotificationDetailSheet: React.FC<NotificationDetailSheetProps> = ({
  isOpen,
  onClose,
  notification,
}) => {
  const navigate = useNavigate();

  if (!notification) return null;

  const handleAction = () => {
    onClose();
    if (notification.category === 'pickup' || notification.title?.toLowerCase().includes('pickup')) {
      navigate('/requests');
    } else if (notification.category === 'reward' || notification.title?.toLowerCase().includes('reward')) {
      navigate('/rewards');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-900 dark:text-white space-y-4">
        <SheetHeader>
          <div className="flex items-center space-x-2 text-emerald-500">
            <Notification01Icon size={18} />
            <SheetTitle className="text-base font-bold font-mono">
              Notification #{notification.id}
            </SheetTitle>
          </div>
          <SheetDescription className="text-xs text-zinc-500 font-mono">
            Event Log Metadata & Action Gateway
          </SheetDescription>
        </SheetHeader>

        <div className="p-4 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <PriorityBadge priority={notification.priority} />
            <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500">
              {notification.category || 'SYSTEM'}
            </Badge>
          </div>

          <h3 className="font-bold text-sm text-zinc-900 dark:text-white pt-1">
            {notification.title || notification.message || 'Notification Event'}
          </h3>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans pt-1">
            {notification.description || notification.body || notification.message || 'Complete details of this automated system notification event.'}
          </p>
        </div>

        <div className="space-y-2 text-[11px]">
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
            <span className="text-zinc-500">Timestamp</span>
            <span>{notification.created_at || 'Just now'}</span>
          </div>
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
            <span className="text-zinc-500">Read Status</span>
            <span className="font-bold">{notification.is_read ? 'READ' : 'UNREAD'}</span>
          </div>
        </div>

        <Button onClick={handleAction} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono">
          Navigate to Module Target <ArrowRight01Icon size={14} className="ml-1.5" />
        </Button>
      </SheetContent>
    </Sheet>
  );
};
