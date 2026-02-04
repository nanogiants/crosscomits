export enum NotificationType {
  POST_PENDING_MODERATION = 'post_pending_moderation',
}

export interface Notification {
  id: string;
  title: string;
  description?: string;
  icon: string;
  type: NotificationType;
  payload?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationUnreadCount {
  count: number;
}

export interface UpdateNotificationDto {
  isRead: boolean;
}
