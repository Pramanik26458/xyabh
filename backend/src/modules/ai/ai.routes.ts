import { Router, Request, Response, NextFunction } from 'express';
import { aiController } from './ai.controller';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import {
  aiGeneralRateLimiter,
  aiHeavyGenerationRateLimiter,
} from '../../middleware/rate-limit.middleware';
import {
  generateContentSchema,
  researchTopicSchema,
  rewriteContentSchema,
  repurposeContentSchema,
  generateHashtagsSchema,
  generateIdeasSchema,
  chatAssistantSchema,
} from './ai.schema';

const router = Router();

// Strict payload size restriction: max 100kb for AI endpoints
const checkPayloadSize = (maxBytes: number) => (req: Request, res: Response, next: NextFunction) => {
  const contentLength = parseInt(req.headers['content-length'] || '0', 10);
  if (contentLength > maxBytes) {
    return res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: `Payload exceeds the ${Math.round(maxBytes / 1024)}KB limit for AI generation requests.`,
      },
    });
  }
  next();
};

router.use(checkPayloadSize(100 * 1024));

// All AI content generation endpoints require authenticated user
router.use(authenticateJWT);

// Apply general rate limiting across all AI endpoints
router.use(aiGeneralRateLimiter);

router.post(
  '/generate',
  aiHeavyGenerationRateLimiter,
  validateRequest(generateContentSchema),
  aiController.generate
);
router.post(
  '/research',
  aiHeavyGenerationRateLimiter,
  validateRequest(researchTopicSchema),
  aiController.research
);
router.post('/rewrite', validateRequest(rewriteContentSchema), aiController.rewrite);
router.post('/improve', validateRequest(rewriteContentSchema), aiController.rewrite);
router.post('/repurpose', validateRequest(repurposeContentSchema), aiController.repurpose);
router.post('/hashtags', validateRequest(generateHashtagsSchema), aiController.hashtags);
router.post('/ideas', validateRequest(generateIdeasSchema), aiController.ideas);
router.post('/chat', validateRequest(chatAssistantSchema), aiController.chat);

export default router;
