import { Router } from 'express';
import { notificationController } from './notification.controller';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import {
  notificationQuerySchema,
  notificationIdParamSchema,
} from './notification.schema';

const router = Router();

// All notification routes require authenticated user
router.use(authenticateJWT);

router.get('/', validateRequest(notificationQuerySchema), notificationController.list);
router.get('/unread-count', notificationController.getUnreadCount);
router.patch('/read-all', notificationController.markAllAsRead);
router.post('/read-all', notificationController.markAllAsRead);
router.put('/read-all', notificationController.markAllAsRead);
router.delete('/clear-all', notificationController.clearAll);
router.delete('/', notificationController.clearAll);
router.patch('/:id/read', validateRequest(notificationIdParamSchema), notificationController.markAsRead);
router.post('/:id/read', validateRequest(notificationIdParamSchema), notificationController.markAsRead);

export default router;
