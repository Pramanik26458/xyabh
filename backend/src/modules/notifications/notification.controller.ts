import { Request, Response, NextFunction } from 'express';
import { notificationService } from './notification.service';
import { successResponse } from '../../utils/response';

export class NotificationController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const result = await notificationService.listNotifications(user.id, req.query as any);
      return successResponse(res, result.items, 'Notifications retrieved', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const result = await notificationService.getUnreadCount(user.id);
      return successResponse(res, result, 'Unread notification count retrieved', 200);
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const id = req.params.id as string;
      const result = await notificationService.markAsRead(user.id, id);
      return res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const result = await notificationService.markAllAsRead(user.id);
      return res.status(200).json({
        success: true,
        message: 'All notifications marked as read',
        data: result,
        updatedCount: result.updatedCount,
      });
    } catch (error) {
      next(error);
    }
  }

  async clearAll(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const result = await notificationService.clearAll(user.id);
      return res.status(200).json({
        success: true,
        message: 'All notifications cleared successfully',
        data: result,
        deletedCount: result.deletedCount,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const notificationController = new NotificationController();
