import { Injectable } from '@nestjs/common';

import { NotificationResponseDto } from './dtos/response/Notification.dto';
import { Notification } from './entities/notification.entity';

@Injectable()
export class NotificationTransformer {
  transformNotificationEntityToResponseDto(notification: Notification): NotificationResponseDto {
    return {
      id: notification.id,
      title: notification.title,
      description: notification.description,
      icon: notification.icon,
      type: notification.type,
      payload: notification.payload,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
    };
  }

  transformNotificationArrayToResponseDtoArray(notifications: Notification[]): NotificationResponseDto[] {
    return notifications.map(notification => this.transformNotificationEntityToResponseDto(notification));
  }
}
