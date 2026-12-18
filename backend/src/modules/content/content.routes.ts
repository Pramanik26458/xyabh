import { Router } from 'express';
import { contentController } from './content.controller';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/rbac.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { Role } from '@prisma/client';
import {
  createContentSchema,
  updateContentSchema,
  contentIdParamSchema,
  contentQuerySchema,
  submitContentSchema,
  approveContentSchema,
  rejectContentSchema,
} from './content.schema';

const router = Router();

// All content management routes require authenticated JWT
router.use(authenticateJWT);

// Admin-specific pending queue (placed before /:id)
router.get('/pending', requireRole(Role.ADMIN), contentController.getPendingQueue);

router.post('/', validateRequest(createContentSchema), contentController.create);
router.get('/', validateRequest(contentQuerySchema), contentController.list);
router.get('/:id', validateRequest(contentIdParamSchema), contentController.getById);
router.patch('/:id', validateRequest(updateContentSchema), contentController.update);
router.put('/:id', validateRequest(updateContentSchema), contentController.update);
router.delete('/:id', validateRequest(contentIdParamSchema), contentController.delete);

// Phase 3 Review & Approval Lifecycle Endpoints
router.post('/:id/submit', validateRequest(submitContentSchema), contentController.submit);
router.post('/:id/approve', requireRole(Role.ADMIN), validateRequest(approveContentSchema), contentController.approve);
router.post('/:id/reject', requireRole(Role.ADMIN), validateRequest(rejectContentSchema), contentController.reject);
router.get('/:id/reviews', validateRequest(contentIdParamSchema), contentController.getReviews);

export default router;
