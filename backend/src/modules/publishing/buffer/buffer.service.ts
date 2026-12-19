import { prisma } from '../../../config/database';
import { logger } from '../../../config/logger';
import { AppError } from '../../../utils/response';
import { bufferClient } from './buffer.client';
import { linkedInClient } from '../linkedin/linkedin.client';
import { ContentStatus, PlatformType, PublishStatus } from '@prisma/client';
import {
  BufferPublishContentResult,
  BufferPublishResultItem,
  BufferShareMode,
} from './buffer.types';

export interface PublishContentInput {
  contentItemId: string;
  adminUserId: string;
  mode?: BufferShareMode;
  scheduledFor?: string;
  selectedPlatforms?: PlatformType[];
}

export class BufferPublishingService {
  /**
   * Publishes approved content to connected Buffer channels (Facebook, Instagram)
   * Updates PlatformContent status and PublishingJob records in PostgreSQL
   */
  async publishApprovedContent(
    input: PublishContentInput
  ): Promise<BufferPublishContentResult> {
    const { contentItemId, adminUserId, mode = 'shareNow', scheduledFor, selectedPlatforms } = input;

    // 1. Fetch content item with platform contents and media assets
    const contentItem = await prisma.contentItem.findUnique({
      where: { id: contentItemId },
      include: {
        platformContents: true,
        mediaAssets: {
          include: {
            mediaAsset: true,
          },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!contentItem) {
      throw new AppError('Content item not found', 404, 'CONTENT_NOT_FOUND');
    }

    if (contentItem.deletedAt) {
      throw new AppError('Cannot publish deleted content', 400, 'CONTENT_DELETED');
    }

    // Must be in APPROVED or PUBLISHED status (allowing retry/additional platforms on published items)
    if (
      contentItem.status !== ContentStatus.APPROVED &&
      contentItem.status !== ContentStatus.PUBLISHED
    ) {
      throw new AppError(
        `Only approved content can be published. Current status is ${contentItem.status}.`,
        400,
        'CONTENT_NOT_APPROVED'
      );
    }

    // Validate scheduledFor when mode is customScheduled
    let scheduledDate: Date | undefined;
    if (mode === 'customScheduled') {
      if (!scheduledFor) {
        throw new AppError(
          'A scheduled date and time is required when scheduling a post.',
          400,
          'SCHEDULE_TIME_REQUIRED'
        );
      }
      scheduledDate = new Date(scheduledFor);
      if (Number.isNaN(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now()) {
        throw new AppError(
          'Scheduled time must be a valid date and time in the future.',
          400,
          'INVALID_SCHEDULE_TIME'
        );
      }
    }

    // 2. Query verified Buffer channels to map platform -> channelId
    const verification = await bufferClient.verifyConnection();
    const connectedChannels = verification.channels.filter((c) => c.isConnected);

    // If direct LinkedIn credentials are configured, add LinkedIn as connected channel
    if (
      linkedInClient.isConfigured() &&
      !connectedChannels.some((c) => c.targetPlatform === PlatformType.LINKEDIN)
    ) {
      try {
        const liProfile = await linkedInClient.getProfile();
        connectedChannels.push({
          channelId: 'linkedin-direct',
          name: liProfile.name,
          displayName: `${liProfile.name} (LinkedIn)`,
          service: 'linkedin',
          targetPlatform: PlatformType.LINKEDIN,
          isConnected: true,
          avatar: liProfile.picture,
        });
      } catch (liErr: any) {
        logger.warn({ err: liErr.message }, 'Failed to append direct LinkedIn channel');
      }
    }

    if (connectedChannels.length === 0) {
      throw new AppError(
        'No connected channels available in Buffer account.',
        400,
        'NO_CONNECTED_BUFFER_CHANNELS'
      );
    }

    // Collect public secure URLs for media assets
    const mediaUrls = contentItem.mediaAssets
      .map((m) => m.mediaAsset.secureUrl || m.mediaAsset.url)
      .filter((url): url is string => Boolean(url));

    // 3. Filter target platforms
    const targetPlatformContents = contentItem.platformContents.filter((pc) => {
      if (selectedPlatforms && selectedPlatforms.length > 0) {
        return selectedPlatforms.includes(pc.platform);
      }
      return true;
    });

    if (targetPlatformContents.length === 0) {
      throw new AppError(
        'No platform content found for the selected platforms.',
        400,
        'NO_PLATFORM_CONTENT'
      );
    }

    const results: BufferPublishResultItem[] = [];
    let publishedCount = 0;
    let failedCount = 0;

    // 4. Publish to each platform's corresponding Buffer channel
    for (const pc of targetPlatformContents) {
      // Find matching connected channel
      const channel = connectedChannels.find((c) => c.targetPlatform === pc.platform);

      if (!channel) {
        logger.warn(
          { platform: pc.platform, contentItemId },
          `Skipping platform ${pc.platform}: No connected Buffer channel found`
        );
        results.push({
          platform: pc.platform,
          channelId: '',
          channelName: 'Not Connected',
          success: false,
          error: `Platform ${pc.platform} is not connected in Buffer.`,
        });
        failedCount++;

        // Update platformContent status to NOT_CONNECTED
        await prisma.platformContent.update({
          where: { id: pc.id },
          data: { publishStatus: PublishStatus.NOT_CONNECTED },
        });

        continue;
      }

      // Format caption text
      const postText = [pc.caption || contentItem.brief || contentItem.title, pc.hashtags]
        .filter(Boolean)
        .join('\n\n');

      // Create or find publishing job record
      const publishingJob = await prisma.publishingJob.create({
        data: {
          contentItemId: contentItem.id,
          platform: pc.platform,
          status: PublishStatus.READY,
          scheduledFor: scheduledFor ? new Date(scheduledFor) : undefined,
        },
      });

      try {
        let externalPostId: string | undefined;
        let responsePayload: any = {};
        let finalStatus: PublishStatus =
          mode === 'shareNow' ? PublishStatus.PUBLISHED : PublishStatus.SCHEDULED;

        if (pc.platform === PlatformType.LINKEDIN && channel.channelId === 'linkedin-direct') {
          if (mode === 'customScheduled' && scheduledDate) {
            // Queue LinkedIn post for the background scheduler instead of publishing immediately
            finalStatus = PublishStatus.SCHEDULED;
            responsePayload = {
              provider: 'linkedin-direct',
              scheduledVia: 'postkaro-scheduler',
              scheduledFor: scheduledDate.toISOString(),
            };
          } else {
            const liResult = await linkedInClient.createPost({
              text: postText,
              mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
            });
            externalPostId = liResult.id;
            responsePayload = liResult;
            finalStatus = PublishStatus.PUBLISHED;
          }
        } else {
          const bufferPost = await bufferClient.createPost({
            channelId: channel.channelId,
            text: postText,
            mode,
            dueAt: scheduledDate ? scheduledDate.toISOString() : scheduledFor,
            mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
            service: channel.service,
            platform: pc.platform,
          });
          externalPostId = bufferPost.id;
          responsePayload = bufferPost;
          finalStatus = mode === 'shareNow' ? PublishStatus.PUBLISHED : PublishStatus.SCHEDULED;
        }

        // Update PublishingJob record
        await prisma.publishingJob.update({
          where: { id: publishingJob.id },
          data: {
            status: finalStatus,
            externalPostId: externalPostId || null,
            publishedAt: finalStatus === PublishStatus.PUBLISHED ? new Date() : undefined,
            responsePayload,
          },
        });

        // Update PlatformContent record
        await prisma.platformContent.update({
          where: { id: pc.id },
          data: { publishStatus: finalStatus },
        });

        results.push({
          platform: pc.platform,
          channelId: channel.channelId,
          channelName: channel.name,
          success: true,
          status: finalStatus === PublishStatus.SCHEDULED ? 'SCHEDULED' : 'PUBLISHED',
          scheduledFor: scheduledDate ? scheduledDate.toISOString() : undefined,
          externalPostId,
        });

        publishedCount++;
      } catch (err: any) {
        const errorMessage = err.message || 'Buffer publishing failed';

        logger.error(
          { platform: pc.platform, channelId: channel.channelId, err: errorMessage },
          'Error creating post via Buffer'
        );

        // Update PublishingJob record with failure
        await prisma.publishingJob.update({
          where: { id: publishingJob.id },
          data: {
            status: PublishStatus.FAILED,
            errorMessage,
            retryCount: { increment: 1 },
          },
        });

        // Update PlatformContent record
        await prisma.platformContent.update({
          where: { id: pc.id },
          data: { publishStatus: PublishStatus.FAILED },
        });

        results.push({
          platform: pc.platform,
          channelId: channel.channelId,
          channelName: channel.name,
          success: false,
          status: 'FAILED',
          error: errorMessage,
        });

        failedCount++;
      }
    }

    // 5. Update overall content item status & published timestamp if any platform published now
    if (publishedCount > 0 && mode === 'shareNow') {
      await prisma.contentItem.update({
        where: { id: contentItem.id },
        data: {
          status: ContentStatus.PUBLISHED,
          publishedAt: new Date(),
        },
      });
    }

    // 6. Record Activity Log
    try {
      await prisma.activityLog.create({
        data: {
          actorId: adminUserId,
          action: 'CONTENT_PUBLISHED',
          targetType: 'ContentItem',
          targetId: contentItem.id,
          description:
            mode === 'customScheduled'
              ? `Scheduled content item "${contentItem.title}" for ${publishedCount} platform(s)`
              : `Published content item "${contentItem.title}" to ${publishedCount} platform(s)`,
          metadata: {
            publishedCount,
            failedCount,
            mode,
            scheduledFor: scheduledDate?.toISOString(),
            results: results as any,
          },
        },
      });
    } catch (logErr) {
      logger.warn({ logErr }, 'Failed to write activity log for publishing');
    }

    return {
      contentItemId: contentItem.id,
      mode,
      totalPlatforms: targetPlatformContents.length,
      publishedCount,
      failedCount,
      results,
    };
  }
}

export const bufferPublishingService = new BufferPublishingService();
