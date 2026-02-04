import { create } from 'zustand';

import { Notification } from '../interfaces/notification';
import { apiService } from '../services/api';

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;

  // Actions
  fetchNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,

  fetchNotifications: async () => {
    set({ loading: true, error: null });
    try {
      const notifications = await apiService.notification.getAll();
      set({ notifications, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch notifications', loading: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const { count } = await apiService.notification.getUnreadCount();
      set({ unreadCount: count });
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  },

  markAsRead: async (id: string) => {
    try {
      const updatedNotification = await apiService.notification.markAsRead(id);
      const { notifications } = get();

      set({
        notifications: notifications.map(n => (n.id === id ? updatedNotification : n)),
        unreadCount: Math.max(0, get().unreadCount - (!notifications.find(n => n.id === id)?.isRead ? 1 : 0)),
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to mark notification as read' });
    }
  },

  markAllAsRead: async () => {
    try {
      await apiService.notification.markAllAsRead();
      const { notifications } = get();

      set({
        notifications: notifications.map(n => ({ ...n, isRead: true })),
        unreadCount: 0,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to mark all notifications as read' });
    }
  },

  deleteNotification: async (id: string) => {
    try {
      await apiService.notification.delete(id);
      const { notifications } = get();
      const notification = notifications.find(n => n.id === id);

      set({
        notifications: notifications.filter(n => n.id !== id),
        unreadCount: notification && !notification.isRead ? Math.max(0, get().unreadCount - 1) : get().unreadCount,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete notification' });
    }
  },

  clearError: () => set({ error: null }),
}));
