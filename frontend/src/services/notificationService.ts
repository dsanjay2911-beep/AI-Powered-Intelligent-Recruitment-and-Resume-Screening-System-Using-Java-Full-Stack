import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { NotificationItem } from '../types/portal';

export async function fetchNotifications(): Promise<NotificationItem[]> {
  const res = await apiClient.get<ApiResponse<NotificationItem[]>>('/notifications');
  return res.data.data;
}

export async function fetchUnreadCount(): Promise<number> {
  const res = await apiClient.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count');
  return res.data.data.unreadCount;
}

export async function markNotificationRead(id: string): Promise<void> {
  await apiClient.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.patch('/notifications/read-all');
}
