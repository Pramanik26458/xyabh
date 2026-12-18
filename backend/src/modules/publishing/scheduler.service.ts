import { ContentStatus, PlatformType, PublishStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { logger } from '../../config/logger';
import { linkedInClient } from './linkedin/linkedin.client';

/**
 * Background scheduler that dispatches locally scheduled PublishingJobs
 * (e.g., direct LinkedIn posts whose scheduledFor timestamp has arrived).
 * Buffer-scheduled posts already carry an externalPostId and execute on Buffer's servers.
 */
class PublishingSchedulerService {
  private timer: NodeJS.Timeout | null = null;
  private isTicking = false;

  start(): void {
    if (!env.SCHEDULER_ENABLED) {
      logger.info('Publishing scheduler disabled via SCHEDULER_ENABLED=false');
      return;
    }

    if (this.timer) {
      return;
    }

    const intervalMs = Math.max(5000, env.PUBLISH_JOB_POLL_INTERVAL_MS || 30000);
    logger.info({ intervalMs }, 'Starting background publishing scheduler');

    // Run an initial check shortly after startup, then poll on interval
    setTimeout(() => {
      void this.processDueJobs();
    }, 3000);

    this.timer = setInterval(() => {
      void this.processDueJobs();
    }, intervalMs);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      logger.info('Background publishing scheduler stopped');
    }
  }

  async processDueJobs(): Promise<void> {
    if (this.isTicking) return;
    this.isTicking = true;

    try {
      const dueJobs = await prisma.publishingJob.findMany({
        where: {
          status: PublishStatus.SCHEDULED,
          scheduledFor: { lte: new Date() },
          externalPostId: null,
        },
        include: {
          contentItem: {
            include: {
              platformContents: true,
              mediaAssets: {
                include: { mediaAsset: true },
                orderBy: { orderIndex: 'asc' },
              },
            },
          },
        },
        orderBy: { scheduledFor: 'asc' },
        take: 10,
      });

      for (const job of dueJobs) {
        // Atomically claim the job to prevent duplicate execution
        const claimed = await prisma.publishingJob.updateMany({
          where: { id: job.id, status: PublishStatus.SCHEDULED },
          data: { status: PublishStatus.PUBLISHING },
        });
        if (claimed.count === 0) continue;

        const { contentItem } = job;
        if (!contentItem || contentItem.deletedAt) {
          await prisma.publishingJob.update({
            where: { id: job.id },
            data: { status: PublishStatus.CANCELLED, errorMessage: 'Content item unavailable' },
          });
          continue;
        }

        const pc = contentItem.platformContents.find((p) => p.platform === job.platform);
        const postText = [pc?.caption || contentItem.brief || contentItem.title, pc?.hashtags]
          .filter(Boolean)
          .join('\n\n');
        const mediaUrls = contentItem.mediaAssets
          .map((m) => m.mediaAsset.secureUrl || m.mediaAsset.url)
          .filter((url): url is string => Boolean(url));

        try {
          if (job.platform === PlatformType.LINKEDIN && linkedInClient.isConfigured()) {
            const liResult = await linkedInClient.createPost({
              text: postText,
              mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
            });

            await prisma.publishingJob.update({
              where: { id: job.id },
              data: {
                status: PublishStatus.PUBLISHED,
                externalPostId: liResult.id,
                publishedAt: new Date(),
                responsePayload: liResult as any,
              },
            });

            if (pc) {
              await prisma.platformContent.update({
                where: { id: pc.id },
                data: { publishStatus: PublishStatus.PUBLISHED },
              });
            }

            await prisma.contentItem.update({
              where: { id: contentItem.id },
              data: {
                status: ContentStatus.PUBLISHED,
                publishedAt: contentItem.publishedAt || new Date(),
              },
            });

            logger.info(
              { jobId: job.id, contentItemId: contentItem.id, externalPostId: liResult.id },
              'Executed scheduled LinkedIn post successfully'
            );
          } else {
            throw new Error(`No local scheduler handler configured for platform ${job.platform}`);
          }
        } catch (err: any) {
          const errorMessage = err?.message || 'Scheduled publishing execution failed';
          logger.error({ jobId: job.id, platform: job.platform, err: errorMessage }, 'Scheduled job failed');

          await prisma.publishingJob.update({
            where: { id: job.id },
            data: {
              status: PublishStatus.FAILED,
              errorMessage,
              retryCount: { increment: 1 },
            },
          });

          if (pc) {
            await prisma.platformContent.update({
              where: { id: pc.id },
              data: { publishStatus: PublishStatus.FAILED },
            });
          }
        }
      }
    } catch (err: any) {
      logger.error({ err: err?.message }, 'Error in background publishing scheduler tick');
    } finally {
      this.isTicking = false;
    }
  }
}

export const publishingScheduler = new PublishingSchedulerService();
