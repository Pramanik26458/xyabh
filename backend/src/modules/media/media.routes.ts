import { Router } from 'express';
import { mediaController, uploadMiddleware } from './media.controller';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { mediaQuerySchema, mediaIdParamSchema } from './media.schema';

const router = Router();

// All media endpoints require authentication
router.use(authenticateJWT);

router.post('/upload', uploadMiddleware.single('file'), mediaController.upload);
router.get('/', validateRequest(mediaQuerySchema), mediaController.list);
router.get('/:id', validateRequest(mediaIdParamSchema), mediaController.getById);
router.delete('/:id', validateRequest(mediaIdParamSchema), mediaController.delete);

export default router;
