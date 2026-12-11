import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Notification03Icon,
  CheckmarkCircle02Icon,
  TruckIcon,
  Leaf01Icon,
} from 'hugeicons-react';
import { notificationApi } from '../api';
import { useNotification } from '../hooks/useNotification';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import type { NotificationItem } from '../types';

export const NotificationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showSuccess } = useNotification();

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationApi.getNotifications(),
  });

  const notifications: NotificationItem[] = notificationsData?.data || [];

  const markReadMutation = useMutation({
    mutationFn: (id: number) => notificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      showSuccess('All notifications marked as read.');
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'pickup':
        return <TruckIcon size={18} className="text-sky-500" />;
      case 'reward':
        return <Leaf01Icon size={18} className="text-emerald-500" />;
      default:
        return <Notification03Icon size={18} className="text-amber-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Notification Center</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time pickup alerts, reward distributions, and platform system announcements
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => markAllReadMutation.mutate()}
          isLoading={markAllReadMutation.isPending}
          leftIcon={<CheckmarkCircle02Icon size={16} />}
        >
          Mark All Read
        </Button>
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          title="No Notifications"
          description="You are all caught up! There are no unread alerts or updates."
          icon={<Notification03Icon size={32} />}
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item: NotificationItem) => (
            <Card
              key={item.id}
              className={`p-4 transition-all ${
                !item.is_read ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start space-x-3">
                  <div className="p-2.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 shrink-0">
                    {getNotificationIcon(item.type)}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{item.title}</h4>
                      <Badge variant={item.type === 'reward' ? 'emerald' : item.type === 'pickup' ? 'sky' : 'amber'}>
                        {item.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{item.body}</p>
                    <span className="text-[10px] text-zinc-400 block">{new Date(item.created_at).toLocaleString()}</span>
                  </div>
                </div>

                {!item.is_read && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => markReadMutation.mutate(item.id)}
                    className="text-xs shrink-0"
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
