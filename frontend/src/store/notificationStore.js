import { create } from 'zustand';
import { notificationApi } from '../services/notificationApi';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isMarkingAll: false,
  error: null,
  successMessage: null,

  // Fetch notifications and unread count from PostgreSQL backend
  fetchNotifications: async (options = { unreadOnly: true }) => {
    set({ isLoading: true, error: null });
    try {
      const params = { limit: 20 };
      if (options?.unreadOnly !== undefined) {
        params.unreadOnly = options.unreadOnly;
      }

      const [listRes, countRes] = await Promise.allSettled([
        notificationApi.listNotifications(params),
        notificationApi.getUnreadCount(),
      ]);

      let items = [];
      if (listRes.status === 'fulfilled') {
        const notifData = listRes.value?.data;
        items = Array.isArray(notifData)
          ? notifData
          : (notifData?.items || notifData?.notifications || []);
      }

      let unread = 0;
      if (countRes.status === 'fulfilled') {
        const countData = countRes.value?.data;
        unread = typeof countData === 'number'
          ? countData
          : (countData?.unreadCount ?? 0);
      } else {
        // Fallback: derive from items if count endpoint failed
        unread = items.filter((i) => !i.isRead).length;
      }

      set({
        notifications: items,
        unreadCount: unread,
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: err.userMessage || 'Failed to load notifications',
      });
    }
  },

  // Mark all unread notifications as read with backend persistence & immediately CLEAR
  markAllAsRead: async () => {
    const { isMarkingAll, unreadCount, notifications } = get();

    // Prevent duplicate requests & redundant executions
    if (isMarkingAll) return;
    if (unreadCount === 0 && notifications.length === 0) {
      return;
    }

    set({ isMarkingAll: true, error: null, successMessage: null });

    try {
      const response = await notificationApi.markAllAsRead();
      const updatedCount =
        response?.updatedCount ??
        response?.data?.updatedCount ??
        unreadCount;

      // Update state: reset unread badge to 0 and immediately CLEAR notifications from panel
      set({
        unreadCount: 0,
        notifications: [],
        isMarkingAll: false,
        successMessage: `All notifications marked as read (${updatedCount} updated)`,
      });

      // Automatically clear success feedback after 3.5s
      setTimeout(() => {
        set((state) => (state.successMessage ? { successMessage: null } : {}));
      }, 3500);

      return response;
    } catch (err) {
      const errorMsg =
        err.userMessage ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Failed to mark all notifications as read.';

      set({
        isMarkingAll: false,
        error: errorMsg,
      });
      throw new Error(errorMsg);
    }
  },

  // Clear all notifications completely
  clearAll: async () => {
    const { isMarkingAll } = get();
    if (isMarkingAll) return;

    set({ isMarkingAll: true, error: null, successMessage: null });
    try {
      await notificationApi.clearAll();
      set({
        unreadCount: 0,
        notifications: [],
        isMarkingAll: false,
        successMessage: 'All notifications cleared',
      });
      setTimeout(() => {
        set((state) => (state.successMessage ? { successMessage: null } : {}));
      }, 3000);
    } catch (err) {
      // Fallback: mark all read and clear state
      try {
        await notificationApi.markAllAsRead();
      } catch {}
      set({
        unreadCount: 0,
        notifications: [],
        isMarkingAll: false,
      });
    }
  },

  // Mark an individual notification as read with backend persistence & dismiss from unread view
  markAsRead: async (id) => {
    if (!id) return;
    try {
      await notificationApi.markAsRead(id);
      set((state) => ({
        unreadCount: Math.max(0, state.unreadCount - 1),
        notifications: state.notifications.filter((item) => item.id !== id),
      }));
    } catch (err) {
      console.warn(`Failed to mark notification ${id} as read:`, err);
    }
  },

  clearFeedback: () => {
    set({ error: null, successMessage: null });
  },
}));
