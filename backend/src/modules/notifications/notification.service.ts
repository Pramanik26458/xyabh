import { prisma } from '../../config/database';
import { Role } from '@prisma/client';
import { AppError } from '../../utils/response';

export class NotificationService {
  /**
   * List notifications for the authenticated user
   */
  async listNotifications(
    userId: string,
    params: { page?: number; limit?: number; unreadOnly?: boolean } = {}
  ) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(50, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (params.unreadOnly) {
      where.isRead = false;
    }

    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Get unread notifications count for user
   */
  async getUnreadCount(userId: string) {
    const unreadCount = await prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return { unreadCount };
  }

  /**
   * Mark a single notification as read (verifying user ownership)
   */
  async markAsRead(userId: string, notificationId: string) {
    if (!userId) {
      throw new AppError('User authentication required.', 401, 'UNAUTHORIZED');
    }

    const notification = await prisma.notification.findFirst({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new AppError('Notification not found.', 404, 'NOT_FOUND');
    }

    if (notification.userId !== userId) {
      throw new AppError('Access denied. You cannot access notifications belonging to another user.', 403, 'FORBIDDEN');
    }

    if (notification.isRead) {
      return notification;
    }

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    return updated;
  }

  /**
   * Mark all unread notifications as read for user
   */
  async markAllAsRead(userId: string) {
    if (!userId) {
      throw new AppError('User authentication required.', 401, 'UNAUTHORIZED');
    }

    const result = await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return { updatedCount: result.count };
  }

  /**
   * Clear all notifications for user
   */
  async clearAll(userId: string) {
    if (!userId) {
      throw new AppError('User authentication required.', 401, 'UNAUTHORIZED');
    }

    const result = await prisma.notification.deleteMany({
      where: { userId },
    });

    return { deletedCount: result.count };
  }

  /**
   * Internal helper to create a persistent notification for a specific user
   */
  async createNotification(data: {
    userId: string;
    title: string;
    message: string;
    type?: string;
    linkUrl?: string;
  }) {
    return prisma.notification.create({
      data: {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type || 'INFO',
        linkUrl: data.linkUrl || null,
      },
    });
  }

  /**
   * Internal helper to dispatch notification to all active ADMIN users
   */
  async notifyAdmins(data: {
    title: string;
    message: string;
    type?: string;
    linkUrl?: string;
  }) {
    const admins = await prisma.user.findMany({
      where: {
        role: Role.ADMIN,
        isActive: true,
      },
      select: { id: true },
    });

    if (admins.length === 0) return;

    await Promise.all(
      admins.map((admin) =>
        prisma.notification.create({
          data: {
            userId: admin.id,
            title: data.title,
            message: data.message,
            type: data.type || 'INFO',
            linkUrl: data.linkUrl || null,
          },
        })
      )
    );
  }
}

export const notificationService = new NotificationService();
