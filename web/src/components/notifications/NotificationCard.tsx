import React, { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import {
  Notification01Icon,
  UserIcon,
  SparklesIcon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  ViewIcon,
} from 'hugeicons-react';
import { PriorityBadge } from './PriorityBadge';
import { NotificationDetailSheet } from './NotificationDetailSheet';

interface NotificationCardProps {
  notification: any;
  onMarkRead?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onMarkRead,
  onDelete,
}) => {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const isUnread = !notification.is_read;

  const getIcon = () => {
    const title = notification.title?.toLowerCase() || '';
    if (title.includes('pickup') || notification.category === 'pickup') {
      return <UserIcon size={18} className="text-purple-500" />;
    }
    if (title.includes('reward') || notification.category === 'reward') {
      return <SparklesIcon size={18} className="text-amber-500" />;
    }
    return <Notification01Icon size={18} className="text-emerald-500" />;
  };

  return (
    <>
      <Card
        className={`p-4 rounded-md border font-mono text-xs transition-all relative overflow-hidden ${
          isUnread
            ? 'bg-emerald-500/5 dark:bg-emerald-950/20 border-emerald-500/30 shadow-xs'
            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
        }`}
      >
        {/* Left Unread Accent Bar */}
        {isUnread && (
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5">
              {getIcon()}
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center space-x-2 flex-wrap">
                <h4 className="font-bold text-zinc-900 dark:text-white text-xs truncate">
                  {notification.title || notification.message}
                </h4>
                <PriorityBadge priority={notification.priority} />
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-sans line-clamp-2 leading-snug">
                {notification.description || notification.body || notification.message}
              </p>

              <span className="text-[10px] text-zinc-400 block pt-0.5">
                {notification.created_at || 'Just now'}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-1 shrink-0">
            {isUnread && onMarkRead && (
              <Button
                onClick={() => onMarkRead(notification.id)}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-emerald-500 hover:bg-emerald-500/10"
                title="Mark Read"
              >
                <CheckmarkCircle02Icon size={16} />
              </Button>
            )}

            <Button
              onClick={() => setIsDetailOpen(true)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              title="View Details"
            >
              <ViewIcon size={16} />
            </Button>

            {onDelete && (
              <Button
                onClick={() => onDelete(notification.id)}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-zinc-400 hover:text-red-500"
                title="Delete Notification"
              >
                <Delete02Icon size={16} />
              </Button>
            )}
          </div>
        </div>
      </Card>

      <NotificationDetailSheet
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        notification={notification}
      />
    </>
  );
};
