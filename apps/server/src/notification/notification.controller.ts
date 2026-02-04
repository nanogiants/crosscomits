import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';

import { AccessRoles } from '../auth/decorators/entity.decorator';
import { RequestEntity } from '../auth/decorators/requestEntity.decorator';
import { ConfigService } from '../config/config.service';
import { User } from '../user/entities/user.entity';

import { CreateNotificationDto } from './dtos/request/CreateNotification.dto';
import { UpdateNotificationDto } from './dtos/request/UpdateNotification.dto';
import { NotificationService } from './notification.service';
import { NotificationTransformer } from './notification.transformer';

@Controller('notification')
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly notificationTransformer: NotificationTransformer,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @AccessRoles('moderator', 'admin')
  async findAll(@RequestEntity() user: User) {
    const notifications = await this.notificationService.findAllForUser(user.id);
    return this.notificationTransformer.transformNotificationArrayToResponseDtoArray(notifications);
  }

  @Get('unread-count')
  @AccessRoles('moderator', 'admin')
  async getUnreadCount(@RequestEntity() user: User) {
    const count = await this.notificationService.findUnreadCountForUser(user.id);
    return { count };
  }

  @Patch(':id')
  @AccessRoles('moderator', 'admin')
  async update(@Param('id') id: string, @RequestEntity() user: User, @Body() updateNotificationDto: UpdateNotificationDto) {
    const notification = await this.notificationService.update(id, user.id, updateNotificationDto);
    return this.notificationTransformer.transformNotificationEntityToResponseDto(notification);
  }

  @Post(':id/mark-read')
  @AccessRoles('moderator', 'admin')
  async markAsRead(@Param('id') id: string, @RequestEntity() user: User) {
    const notification = await this.notificationService.markAsRead(id, user.id);
    return this.notificationTransformer.transformNotificationEntityToResponseDto(notification);
  }

  @Post('mark-all-read')
  @AccessRoles('moderator', 'admin')
  async markAllAsRead(@RequestEntity() user: User) {
    await this.notificationService.markAllAsReadForUser(user.id);
    return { message: 'All notifications marked as read' };
  }

  @Delete(':id')
  @AccessRoles('moderator', 'admin')
  async delete(@Param('id') id: string, @RequestEntity() user: User) {
    await this.notificationService.delete(id, user.id);
    return { message: 'Notification deleted' };
  }

  // DEBUG ENDPOINTS - Only available in development/local environments
  @Post('debug/create-for-self')
  @AccessRoles('moderator', 'admin')
  async createDebugNotificationForSelf(@Body() body: { title: string; description?: string }, @RequestEntity() user: User) {
    const nodeEnv = this.configService.get('NODE_ENV');
    if (nodeEnv === 'production') {
      throw new BadRequestException('Debug endpoints are not available in production');
    }

    const createNotificationDto: CreateNotificationDto = {
      userId: user.id,
      title: body.title,
      description: body.description || 'Debug notification created for testing',
      icon: 'notification',
      type: 'post_pending_moderation' as any,
      payload: { debug: true, createdBy: user.id },
    };

    const notification = await this.notificationService.create(createNotificationDto);
    return this.notificationTransformer.transformNotificationEntityToResponseDto(notification);
  }
}
