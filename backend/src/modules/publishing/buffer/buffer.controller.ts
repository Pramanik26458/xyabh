import { Request, Response, NextFunction } from 'express';
import { bufferClient } from './buffer.client';
import { bufferPublishingService } from './buffer.service';
import { linkedInClient } from '../linkedin/linkedin.client';
import { successResponse, AppError } from '../../../utils/response';
import { PlatformType } from '@prisma/client';
import { logger } from '../../../config/logger';

export class BufferController {
  /**
   * ADMIN-only endpoint to verify Buffer API connection and map channels
   * GET /api/v1/publishing/buffer/verify (or /api/v1/buffer/verify)
   */
  async verifyConnection(req: Request, res: Response, next: NextFunction) {
    try {
      const preferredOrgId = req.query.organizationId as string | undefined;
      const result = await bufferClient.verifyConnection(preferredOrgId);

      // Augment with direct LinkedIn channel if configured
      if (
        linkedInClient.isConfigured() &&
        !result.channels.some((c) => c.targetPlatform === PlatformType.LINKEDIN)
      ) {
        try {
          const liProfile = await linkedInClient.getProfile();
          result.channels.push({
            channelId: 'linkedin-direct',
            name: liProfile.name,
            displayName: `${liProfile.name} (LinkedIn)`,
            service: 'linkedin',
            targetPlatform: PlatformType.LINKEDIN,
            isConnected: true,
            avatar: liProfile.picture,
          });

          if (!result.platformCoverage.connectedPlatforms.includes(PlatformType.LINKEDIN)) {
            result.platformCoverage.connectedPlatforms.push(PlatformType.LINKEDIN);
            result.platformCoverage.missingPlatforms =
              result.platformCoverage.missingPlatforms.filter(
                (p) => p !== PlatformType.LINKEDIN
              );
            result.platformCoverage.coveragePercentage = `${Math.round(
              (result.platformCoverage.connectedPlatforms.length /
                result.platformCoverage.totalExpectedPlatforms) *
                100
            )}%`;
          }
        } catch (liErr: any) {
          logger.warn({ err: liErr.message }, 'Failed to augment LinkedIn verification');
        }
      }

      return successResponse(
        res,
        result,
        'Buffer connection and channels verified successfully'
      );
    } catch (err) {
      next(err);
    }
  }

  /**
   * ADMIN-only endpoint to list connected Buffer channels for an organization
   * GET /api/v1/publishing/buffer/channels (or /api/v1/buffer/channels)
   */
  async getChannels(req: Request, res: Response, next: NextFunction) {
    try {
      const orgId =
        (req.query.organizationId as string) ||
        process.env.BUFFER_DEFAULT_ORGANIZATION_ID ||
        process.env.BUFFER_ORGANIZATION_ID;

      let channels: any[] = [];
      if (!orgId) {
        const account = await bufferClient.getAccount();
        const firstOrgId = account.organizations[0]?.id;
        channels = await bufferClient.getChannels(firstOrgId);
      } else {
        channels = await bufferClient.getChannels(orgId);
      }

      // Append direct LinkedIn channel if configured
      if (linkedInClient.isConfigured() && !channels.some((c: any) => c.service === 'linkedin')) {
        try {
          const liProfile = await linkedInClient.getProfile();
          channels.push({
            id: 'linkedin-direct',
            name: liProfile.name,
            displayName: `${liProfile.name} (LinkedIn)`,
            service: 'linkedin',
            avatar: liProfile.picture,
            isDisconnected: false,
          });
        } catch (liErr: any) {
          logger.warn({ err: liErr.message }, 'Failed to append direct LinkedIn channel');
        }
      }

      return successResponse(res, channels, 'Buffer channels retrieved successfully');
    } catch (err) {
      next(err);
    }
  }

  /**
   * ADMIN-only endpoint to execute real publishing of approved content via Buffer
   * POST /api/v1/publishing/buffer/publish (or /api/v1/buffer/publish)
   */
  async publishApprovedContent(req: Request, res: Response, next: NextFunction) {
    try {
      const { contentItemId, mode, scheduledFor, selectedPlatforms } = req.body;

      if (!contentItemId) {
        throw new AppError('contentItemId is required', 400, 'VALIDATION_ERROR');
      }

      const adminUserId = (req as any).user?.id;
      if (!adminUserId) {
        throw new AppError('Admin authentication required', 401, 'UNAUTHORIZED');
      }

      const result = await bufferPublishingService.publishApprovedContent({
        contentItemId,
        adminUserId,
        mode,
        scheduledFor,
        selectedPlatforms,
      });

      const actionVerb = mode === 'customScheduled' ? 'scheduled' : 'published';
      const summaryMsg =
        result.publishedCount === 0 && result.failedCount > 0
          ? `Publishing failed: 0 succeeded, ${result.failedCount} failed`
          : `Content ${actionVerb}: ${result.publishedCount} succeeded, ${result.failedCount} failed`;

      return successResponse(res, result, summaryMsg);
    } catch (err) {
      next(err);
    }
  }
}

export const bufferController = new BufferController();
