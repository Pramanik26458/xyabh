import { Router } from 'express';
import { bufferController } from './buffer.controller';
import { authenticateJWT } from '../../../middleware/auth.middleware';
import { requireRole } from '../../../middleware/rbac.middleware';
import { Role } from '@prisma/client';

const router = Router();

/**
 * @route   GET /api/v1/publishing/buffer/verify (or /api/v1/buffer/verify)
 * @desc    ADMIN-only: Verify connection to Buffer API and list connected channels
 * @access  Private (ADMIN only)
 */
router.get(
  '/verify',
  authenticateJWT,
  requireRole(Role.ADMIN),
  (req, res, next) => bufferController.verifyConnection(req, res, next)
);

/**
 * @route   GET /api/v1/publishing/buffer/channels (or /api/v1/buffer/channels)
 * @desc    ADMIN-only: Get connected channels for organization
 * @access  Private (ADMIN only)
 */
router.get(
  '/channels',
  authenticateJWT,
  requireRole(Role.ADMIN),
  (req, res, next) => bufferController.getChannels(req, res, next)
);

/**
 * @route   POST /api/v1/publishing/buffer/publish (or /api/v1/buffer/publish)
 * @desc    ADMIN-only: Execute publishing of approved content to Buffer channels
 * @access  Private (ADMIN only)
 */
router.post(
  '/publish',
  authenticateJWT,
  requireRole(Role.ADMIN),
  (req, res, next) => bufferController.publishApprovedContent(req, res, next)
);

export default router;
