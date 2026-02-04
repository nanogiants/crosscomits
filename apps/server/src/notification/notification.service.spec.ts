import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../user/entities/user.entity';

import { CreateNotificationDto } from './dtos/request/CreateNotification.dto';
import { UpdateNotificationDto } from './dtos/request/UpdateNotification.dto';
import { Notification, NotificationType } from './entities/notification.entity';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let repository: Repository<Notification>;

  const mockNotification: Partial<Notification> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    userId: 'user-123',
    title: 'Test Notification',
    description: 'Test Description',
    icon: 'notification',
    type: NotificationType.POST_PENDING_MODERATION,
    payload: { postId: 'post-123' },
    isRead: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    password: 'hashedpassword',
    firstname: 'Test',
    lastname: 'User',
    description: 'Test description',
    phone: '123456789',
    job: 'Developer',
    roles: ['moderator'],
    img: null,
    emailPublic: true,
    collections: [],
    posts: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    h5pIds: [],
    type: '',
    name: '',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        {
          provide: getRepositoryToken(Notification),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            count: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
    repository = module.get<Repository<Notification>>(getRepositoryToken(Notification));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a notification', async () => {
      const createNotificationDto: CreateNotificationDto = {
        userId: 'user-123',
        title: 'Test Notification',
        description: 'Test Description',
        type: NotificationType.POST_PENDING_MODERATION,
        payload: { postId: 'post-123' },
      };

      jest.spyOn(repository, 'create').mockReturnValue(mockNotification as Notification);
      jest.spyOn(repository, 'save').mockResolvedValue(mockNotification as Notification);

      const result = await service.create(createNotificationDto);

      expect(repository.create).toHaveBeenCalledWith(createNotificationDto);
      expect(repository.save).toHaveBeenCalledWith(mockNotification);
      expect(result).toEqual(mockNotification);
    });
  });

  describe('findAllForUser', () => {
    it('should return all notifications for a user', async () => {
      const userId = 'user-123';
      const notifications = [mockNotification];

      jest.spyOn(repository, 'find').mockResolvedValue(notifications as Notification[]);

      const result = await service.findAllForUser(userId);

      expect(repository.find).toHaveBeenCalledWith({
        where: { userId },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(notifications);
    });
  });

  describe('findUnreadCountForUser', () => {
    it('should return unread count for a user', async () => {
      const userId = 'user-123';
      const unreadCount = 5;

      jest.spyOn(repository, 'count').mockResolvedValue(unreadCount);

      const result = await service.findUnreadCountForUser(userId);

      expect(repository.count).toHaveBeenCalledWith({
        where: { userId, isRead: false },
      });
      expect(result).toBe(unreadCount);
    });
  });

  describe('findById', () => {
    it('should return a notification by id', async () => {
      const notificationId = '123e4567-e89b-12d3-a456-426614174000';
      const notificationWithUser = { ...mockNotification, user: mockUser };

      jest.spyOn(repository, 'findOne').mockResolvedValue(notificationWithUser as Notification);

      const result = await service.findById(notificationId);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: notificationId },
        relations: ['user'],
      });
      expect(result).toEqual(notificationWithUser);
    });

    it('should throw NotFoundException when notification not found', async () => {
      const notificationId = 'non-existent-id';

      jest.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(service.findById(notificationId)).rejects.toThrow(NotFoundException);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: notificationId },
        relations: ['user'],
      });
    });
  });

  describe('update', () => {
    it('should update a notification', async () => {
      const notificationId = '123e4567-e89b-12d3-a456-426614174000';
      const userId = 'user-123';
      const updateDto: UpdateNotificationDto = { isRead: true };
      const updatedNotification = { ...mockNotification, isRead: true };

      jest.spyOn(service, 'findById').mockResolvedValue(mockNotification as Notification);
      jest.spyOn(repository, 'save').mockResolvedValue(updatedNotification as Notification);

      const result = await service.update(notificationId, userId, updateDto);

      expect(service.findById).toHaveBeenCalledWith(notificationId);
      expect(repository.save).toHaveBeenCalledWith({ ...mockNotification, ...updateDto });
      expect(result).toEqual(updatedNotification);
    });

    it('should throw ForbiddenException when user does not own notification', async () => {
      const notificationId = '123e4567-e89b-12d3-a456-426614174000';
      const userId = 'different-user';
      const updateDto: UpdateNotificationDto = { isRead: true };

      jest.spyOn(service, 'findById').mockResolvedValue(mockNotification as Notification);

      await expect(service.update(notificationId, userId, updateDto)).rejects.toThrow(ForbiddenException);
      expect(service.findById).toHaveBeenCalledWith(notificationId);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      const notificationId = '123e4567-e89b-12d3-a456-426614174000';
      const userId = 'user-123';
      const updatedNotification = { ...mockNotification, isRead: true };

      jest.spyOn(service, 'update').mockResolvedValue(updatedNotification as Notification);

      const result = await service.markAsRead(notificationId, userId);

      expect(service.update).toHaveBeenCalledWith(notificationId, userId, { isRead: true });
      expect(result).toEqual(updatedNotification);
    });
  });

  describe('markAllAsReadForUser', () => {
    it('should mark all notifications as read for a user', async () => {
      const userId = 'user-123';

      jest.spyOn(repository, 'update').mockResolvedValue({ affected: 3 } as any);

      await service.markAllAsReadForUser(userId);

      expect(repository.update).toHaveBeenCalledWith({ userId, isRead: false }, { isRead: true });
    });
  });

  describe('delete', () => {
    it('should delete a notification', async () => {
      const notificationId = '123e4567-e89b-12d3-a456-426614174000';
      const userId = 'user-123';

      jest.spyOn(service, 'findById').mockResolvedValue(mockNotification as Notification);
      jest.spyOn(repository, 'delete').mockResolvedValue({ affected: 1 } as any);

      await service.delete(notificationId, userId);

      expect(service.findById).toHaveBeenCalledWith(notificationId);
      expect(repository.delete).toHaveBeenCalledWith(notificationId);
    });

    it('should throw ForbiddenException when user does not own notification', async () => {
      const notificationId = '123e4567-e89b-12d3-a456-426614174000';
      const userId = 'different-user';

      jest.spyOn(service, 'findById').mockResolvedValue(mockNotification as Notification);

      await expect(service.delete(notificationId, userId)).rejects.toThrow(ForbiddenException);
      expect(service.findById).toHaveBeenCalledWith(notificationId);
    });
  });
});
