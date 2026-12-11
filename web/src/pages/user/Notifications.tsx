import React, { useState } from 'react';
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  useDeleteNotification,
} from '../../hooks/useNotifications';
import { NotificationHero } from '../../components/notifications/NotificationHero';
import { NotificationStats } from '../../components/notifications/NotificationStats';
import { NotificationSearch } from '../../components/notifications/NotificationSearch';
import { NotificationFilterBar } from '../../components/notifications/NotificationFilterBar';
import type { NotificationFilterState } from '../../components/notifications/NotificationFilterBar';
import { NotificationCard } from '../../components/notifications/NotificationCard';
import { NotificationSkeleton } from '../../components/notifications/NotificationSkeleton';
import { NotificationErrorState } from '../../components/notifications/NotificationErrorState';
import { NotificationEmptyState } from '../../components/notifications/NotificationEmptyState';
import { toast } from 'react-hot-toast';

export const Notifications: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<NotificationFilterState>({});

  const { data: notifications = [], isLoading, isError, refetch } = useNotifications();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();
  const deleteMutation = useDeleteNotification();

  const handleMarkRead = (id: number) => {
    markReadMutation.mutate(id, {
      onSuccess: () => toast.success('Notification marked as read'),
    });
  };

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate(undefined, {
      onSuccess: () => toast.success('All notifications marked as read'),
    });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success('Notification deleted'),
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilters({});
    toast.success('Filters cleared');
  };

  // Filter items based on searchQuery & filters
  const filteredNotifications = notifications.filter((n: any) => {
    if (filters.status === 'unread' && n.is_read) return false;
    if (filters.status === 'read' && !n.is_read) return false;
    if (filters.category && n.category !== filters.category) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const title = n.title?.toLowerCase() || '';
      const desc = (n.description || n.body || n.message)?.toLowerCase() || '';
      return title.includes(q) || desc.includes(q);
    }
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (isLoading) {
    return <NotificationSkeleton />;
  }

  if (isError) {
    return (
      <NotificationErrorState
        title="Failed to load notification center"
        message="An error occurred while connecting to the activity inbox server."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Glass Hero Banner */}
      <NotificationHero
        unreadCount={unreadCount}
        onMarkAllRead={handleMarkAllRead}
        isMarkingAll={markAllReadMutation.isPending}
      />

      {/* 2. Executive KPI Stats */}
      <NotificationStats notifications={notifications} />

      {/* 3. Search Bar */}
      <NotificationSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* 4. Filter Toolbar */}
      <NotificationFilterBar
        filters={filters}
        onFilterChange={setFilters}
        onReset={handleResetFilters}
        onRefresh={refetch}
        onMarkAllRead={handleMarkAllRead}
        unreadCount={unreadCount}
      />

      {/* 5. Notification Inbox Cards Stream */}
      {filteredNotifications.length === 0 ? (
        <NotificationEmptyState />
      ) : (
        <div className="space-y-3 font-sans">
          {filteredNotifications.map((n) => (
            <NotificationCard
              key={n.id}
              notification={n}
              onMarkRead={handleMarkRead}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
