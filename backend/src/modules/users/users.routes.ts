import { Router } from 'express';
import { usersController } from './users.controller';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/rbac.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { updateRoleSchema, updateStatusSchema, createUserSchema } from './users.schema';
import { Role } from '@prisma/client';

const router = Router();

// All routes require authenticated JWT and ADMIN role
router.use(authenticateJWT);
router.use(requireRole(Role.ADMIN));

router.get('/', usersController.list);
router.post('/', validateRequest(createUserSchema), usersController.create);
router.get('/:id', usersController.getById);
router.patch('/:id/role', validateRequest(updateRoleSchema), usersController.updateRole);
router.patch('/:id/status', validateRequest(updateStatusSchema), usersController.updateStatus);
router.delete('/:id', usersController.delete);

export default router;
