import { NotificationType } from '../../entities/notification.entity';

export class NotificationResponseDto {
  id: string;
  title: string;
  description?: string;
  icon: string;
  type: NotificationType;
  payload?: Record<string, any>;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}
