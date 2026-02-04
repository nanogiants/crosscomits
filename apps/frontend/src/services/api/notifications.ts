import { AxiosInstance } from 'axios';

import { Notification, NotificationUnreadCount, UpdateNotificationDto } from '../../interfaces/notification';

import { createAxiosInstance } from './utils/createAxios';

export class ApiNotificationService {
  private instance: AxiosInstance;

  constructor() {
    this.instance = createAxiosInstance('/notification');
  }

  async getAll(): Promise<Notification[]> {
    const { data } = await this.instance.get<Notification[]>('');
    return data;
  }

  async getUnreadCount(): Promise<NotificationUnreadCount> {
    const { data } = await this.instance.get<NotificationUnreadCount>('/unread-count');
    return data;
  }

  async update(id: string, payload: UpdateNotificationDto): Promise<Notification> {
    const { data } = await this.instance.patch<Notification>(`/${id}`, payload);
    return data;
  }

  async markAsRead(id: string): Promise<Notification> {
    const { data } = await this.instance.post<Notification>(`/${id}/mark-read`);
    return data;
  }

  async markAllAsRead(): Promise<{ message: string }> {
    const { data } = await this.instance.post<{ message: string }>('/mark-all-read');
    return data;
  }

  async delete(id: string): Promise<{ message: string }> {
    const { data } = await this.instance.delete<{ message: string }>(`/${id}`);
    return data;
  }

  async createDebugNotification(payload: { title: string; description?: string }): Promise<Notification> {
    const { data } = await this.instance.post<Notification>('/debug/create-for-self', payload);
    return data;
  }
}
