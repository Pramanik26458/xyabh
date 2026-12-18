import { apiClient } from './apiClient';

export const notificationApi = {
  /**
   * List notifications for authenticated user
   */
  listNotifications: async (params = {}) => {
    const response = await apiClient.get('/notifications', { params });
    return response.data;
  },

  /**
   * Get unread notification count
   */
  getUnreadCount: async () => {
    const response = await apiClient.get('/notifications/unread-count');
    return response.data;
  },

  /**
   * Mark single notification as read
   */
  markAsRead: async (id) => {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response.data;
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async () => {
    const response = await apiClient.patch('/notifications/read-all');
    return response.data;
  },

  /**
   * Clear all notifications for user
   */
  clearAll: async () => {
    const response = await apiClient.delete('/notifications/clear-all');
    return response.data;
  },
};
