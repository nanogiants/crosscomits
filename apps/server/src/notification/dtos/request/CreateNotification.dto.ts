import { IsOptional, IsString, IsEnum, IsObject } from 'class-validator';

import { NotificationType } from '../../entities/notification.entity';

export class CreateNotificationDto {
  @IsString()
  userId: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsEnum(NotificationType)
  type: NotificationType;

  @IsOptional()
  @IsObject()
  payload?: Record<string, any>;
}
