import { prisma } from '../../config/database';
import {
  ContentStatus,
  PlatformType,
  Role,
  ActivityAction,
  PublishStatus,
  ReviewAction,
} from '@prisma/client';
import { AppError } from '../../utils/response';
import { CreateContentInput, UpdateContentInput } from './content.schema';
import { notificationService } from '../notifications/notification.service';
import { logger } from '../../config/logger';

export class ContentService {
  /**
   * Helper to format ContentItem with clean platformData dictionary matching frontend expectations
   */
  private formatContentResponse(item: any) {
    const platformData: Record<string, any> = {};
    const platforms: string[] = [];

    if (item.platformContents && Array.isArray(item.platformContents)) {
      item.platformContents.forEach((pc: any) => {
        const platKey = pc.platform.toLowerCase();
        platforms.push(platKey);
        platformData[platKey] = {
          caption: pc.caption || '',
          description: pc.description || '',
          subject: pc.subject || '',
          hashtags: pc.hashtags || '',
          publishStatus: pc.publishStatus,
        };
      });
    }

    const media = (item.mediaAssets || []).map((cm: any) => {
      const asset = cm.mediaAsset || cm;
      return {
        id: asset.id,
        name: asset.originalFilename || asset.name,
        type: (asset.mediaType || 'image').toLowerCase(),
        size: asset.sizeFormatted || asset.size,
        url: asset.secureUrl || asset.url,
        cloudinaryPublicId: asset.cloudinaryPublicId,
      };
    });

    return {
      id: item.id,
      title: item.title,
      brief: item.brief,
      status: item.status.toLowerCase(),
      contentVersion: item.contentVersion || 1,
      submittedAt: item.submittedAt || null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      approvedAt: item.approvedAt,
      rejectedAt: item.rejectedAt,
      publishedAt: item.publishedAt,
      rejectionReason: item.rejectionReason,
      reviews: item.reviews || [],
      submittedSnapshot: item.submittedSnapshot || item.reviews?.[0]?.snapshot || null,
      author: item.author
        ? {
            id: item.author.id,
            name: item.author.name,
            role: item.author.role,
            jobTitle: item.author.jobTitle,
            avatar: item.author.avatarUrl,
          }
        : undefined,
      reviewer: item.reviewer
        ? {
            id: item.reviewer.id,
            name: item.reviewer.name,
            role: item.reviewer.role,
          }
        : undefined,
      platforms,
      platformData,
      media,
    };
  }

  /**
   * Create a new draft content item with platform-specific content records
   */
  async createDraft(input: CreateContentInput, user: { id: string; role: Role }) {
    const status = input.status || ContentStatus.DRAFT;

    // Execute atomic creation in transaction
    const createdItem = await prisma.$transaction(async (tx) => {
      // 1. Create primary ContentItem
      const contentItem = await tx.contentItem.create({
        data: {
          title: input.title,
          brief: input.brief || null,
          status,
          authorId: user.id,
        },
      });

      // 2. Create PlatformContent records for all selected platforms
      const platformRecords = input.platforms.map((platform) => {
        const data = (input.platformData?.[platform] || {}) as any;
        return {
          contentItemId: contentItem.id,
          platform,
          caption: data.caption || '',
          description: data.description || '',
          subject: data.subject || '',
          hashtags: data.hashtags || '',
          publishStatus: PublishStatus.NOT_CONNECTED,
        };
      });

      for (const record of platformRecords) {
        await tx.platformContent.create({
          data: record,
        });
      }

      // 3. Connect Media Assets if provided
      if (input.mediaAssetIds && input.mediaAssetIds.length > 0) {
        for (let i = 0; i < input.mediaAssetIds.length; i++) {
          const mediaAssetId = input.mediaAssetIds[i];
          await tx.contentMedia.create({
            data: {
              contentItemId: contentItem.id,
              mediaAssetId,
              orderIndex: i,
            },
          });
        }
      }

      // 4. Activity Log
      await tx.activityLog.create({
        data: {
          actorId: user.id,
          action: status === ContentStatus.PENDING_REVIEW ? ActivityAction.CONTENT_SUBMITTED : ActivityAction.DRAFT_SAVED,
          targetType: 'ContentItem',
          targetId: contentItem.id,
          description: `Created content draft: "${contentItem.title}" for ${input.platforms.join(', ')}`,
        },
      });

      // Fetch full item with relations for response
      return tx.contentItem.findUnique({
        where: { id: contentItem.id },
        include: {
          author: true,
          reviewer: true,
          platformContents: true,
          mediaAssets: {
            include: { mediaAsset: true },
            orderBy: { orderIndex: 'asc' },
          },
        },
      });
    });

    return this.formatContentResponse(createdItem);
  }

  /**
   * List content items with strict ownership filtering for employees and organization-wide visibility for admins
   */
  async listContent(
    user: { id: string; role: Role },
    options: {
      status?: ContentStatus;
      platform?: PlatformType;
      authorId?: string;
      search?: string;
      page?: number;
      limit?: number;
      sortBy?: 'createdAt' | 'updatedAt' | 'title';
      order?: 'asc' | 'desc';
    }
  ) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.max(1, Math.min(50, options.limit || 10));
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null, // Exclude soft-deleted items
    };

    // Access control:
    // Employees can only view their own drafts and content
    // Admins can view all content across the company
    if (user.role !== Role.ADMIN) {
      where.authorId = user.id;
    } else if (options.authorId) {
      // Admins can filter by specific employee
      where.authorId = options.authorId;
    }

    if (options.status) {
      where.status = options.status;
    }

    if (options.platform) {
      where.platformContents = {
        some: {
          platform: options.platform,
        },
      };
    }

    if (options.search) {
      where.OR = [
        { title: { contains: options.search, mode: 'insensitive' } },
        { brief: { contains: options.search, mode: 'insensitive' } },
        {
          platformContents: {
            some: {
              OR: [
                { caption: { contains: options.search, mode: 'insensitive' } },
                { hashtags: { contains: options.search, mode: 'insensitive' } },
                { subject: { contains: options.search, mode: 'insensitive' } },
              ],
            },
          },
        },
      ];
    }

    const orderBy: any = {};
    const sortField = options.sortBy || 'createdAt';
    const sortOrder = options.order || 'desc';
    orderBy[sortField] = sortOrder;

    const [total, items] = await Promise.all([
      prisma.contentItem.count({ where }),
      prisma.contentItem.findMany({
        where,
        include: {
          author: true,
          reviewer: true,
          platformContents: true,
          mediaAssets: {
            include: { mediaAsset: true },
            orderBy: { orderIndex: 'asc' },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    return {
      items: items.map((item) => this.formatContentResponse(item)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get single content item by ID with strict ownership validation
   */
  async getContentById(id: string, user: { id: string; role: Role }) {
    const item = await prisma.contentItem.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        author: true,
        reviewer: true,
        platformContents: true,
        mediaAssets: {
          include: { mediaAsset: true },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!item) {
      throw new AppError('Content item not found.', 404, 'NOT_FOUND');
    }

    // Role-based authorization: Employees cannot view other employees' private drafts
    if (user.role !== Role.ADMIN && item.authorId !== user.id) {
      throw new AppError('Access denied. You do not have permission to view this content.', 403, 'FORBIDDEN');
    }

    return this.formatContentResponse(item);
  }

  /**
   * Update an eligible draft or rejected content item
   */
  async updateDraft(id: string, input: UpdateContentInput, user: { id: string; role: Role }) {
    const existing = await prisma.contentItem.findFirst({
      where: { id, deletedAt: null },
      include: { platformContents: true },
    });

    if (!existing) {
      throw new AppError('Content item not found.', 404, 'NOT_FOUND');
    }

    // Ownership check: Only author or admin can update
    if (user.role !== Role.ADMIN && existing.authorId !== user.id) {
      throw new AppError('Access denied. You cannot edit content authored by another user.', 403, 'FORBIDDEN');
    }

    // Workflow rule: Only DRAFT or REJECTED content can be edited by an employee
    if (user.role !== Role.ADMIN && existing.status !== ContentStatus.DRAFT && existing.status !== ContentStatus.REJECTED) {
      throw new AppError(
        `Cannot edit content currently in "${existing.status}" status. Only DRAFT or REJECTED content may be edited.`,
        400,
        'CANNOT_EDIT_LOCKED_CONTENT'
      );
    }

    // Employees cannot transition status to APPROVED or PUBLISHED
    if (user.role !== Role.ADMIN && input.status) {
      if ((input.status as any) === ContentStatus.APPROVED || (input.status as any) === ContentStatus.PUBLISHED) {
        throw new AppError('Employees are not authorized to mark content as APPROVED or PUBLISHED.', 403, 'FORBIDDEN');
      }
    }

    const updatedItem = await prisma.$transaction(async (tx) => {
      // 1. Update ContentItem scalars
      const dataToUpdate: any = {
        contentVersion: { increment: 1 },
      };
      if (input.title !== undefined) dataToUpdate.title = input.title;
      if (input.brief !== undefined) dataToUpdate.brief = input.brief;
      if (input.status !== undefined) dataToUpdate.status = input.status;

      await tx.contentItem.update({
        where: { id },
        data: dataToUpdate,
      });

      // 2. If platforms are updated, re-sync platform content
      if (input.platforms && input.platforms.length > 0) {
        // Remove platforms no longer in list
        await tx.platformContent.deleteMany({
          where: {
            contentItemId: id,
            platform: { notIn: input.platforms },
          },
        });

        // Upsert platform content records
        for (const platform of input.platforms) {
          const pData = (input.platformData?.[platform] || {}) as any;
          const existingPC = existing.platformContents.find((p) => p.platform === platform);

          if (existingPC) {
            await tx.platformContent.update({
              where: { id: existingPC.id },
              data: {
                caption: pData.caption !== undefined ? pData.caption : existingPC.caption,
                description: pData.description !== undefined ? pData.description : existingPC.description,
                subject: pData.subject !== undefined ? pData.subject : existingPC.subject,
                hashtags: pData.hashtags !== undefined ? pData.hashtags : existingPC.hashtags,
              },
            });
          } else {
            await tx.platformContent.create({
              data: {
                contentItemId: id,
                platform,
                caption: pData.caption || '',
                description: pData.description || '',
                subject: pData.subject || '',
                hashtags: pData.hashtags || '',
                publishStatus: PublishStatus.NOT_CONNECTED,
              },
            });
          }
        }
      } else if (input.platformData) {
        // Just update existing platform data fields
        for (const [platformStr, pDataRaw] of Object.entries(input.platformData)) {
          const platform = platformStr as PlatformType;
          const pData = (pDataRaw || {}) as any;
          const existingPC = existing.platformContents.find((p) => p.platform === platform);
          if (existingPC) {
            await tx.platformContent.update({
              where: { id: existingPC.id },
              data: {
                caption: pData.caption !== undefined ? pData.caption : existingPC.caption,
                description: pData.description !== undefined ? pData.description : existingPC.description,
                subject: pData.subject !== undefined ? pData.subject : existingPC.subject,
                hashtags: pData.hashtags !== undefined ? pData.hashtags : existingPC.hashtags,
              },
            });
          }
        }
      }

      // 3. Update media attachments if array passed
      if (input.mediaAssetIds !== undefined) {
        await tx.contentMedia.deleteMany({
          where: { contentItemId: id },
        });

        for (let i = 0; i < input.mediaAssetIds.length; i++) {
          await tx.contentMedia.create({
            data: {
              contentItemId: id,
              mediaAssetId: input.mediaAssetIds[i],
              orderIndex: i,
            },
          });
        }
      }

      // 4. Audit Log
      await tx.activityLog.create({
        data: {
          actorId: user.id,
          action: ActivityAction.DRAFT_SAVED,
          targetType: 'ContentItem',
          targetId: id,
          description: `Updated content draft: "${existing.title}"`,
        },
      });

      return tx.contentItem.findUnique({
        where: { id },
        include: {
          author: true,
          reviewer: true,
          platformContents: true,
          mediaAssets: {
            include: { mediaAsset: true },
            orderBy: { orderIndex: 'asc' },
          },
        },
      });
    });

    return this.formatContentResponse(updatedItem);
  }

  /**
   * Delete an eligible draft or rejected item
   */
  async deleteContent(id: string, user: { id: string; role: Role }) {
    const existing = await prisma.contentItem.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      throw new AppError('Content item not found.', 404, 'NOT_FOUND');
    }

    // Ownership check: Only author or admin can delete
    if (user.role !== Role.ADMIN && existing.authorId !== user.id) {
      throw new AppError('Access denied. You cannot delete content authored by another user.', 403, 'FORBIDDEN');
    }

    // Employees can only delete DRAFT or REJECTED content
    if (user.role !== Role.ADMIN && existing.status !== ContentStatus.DRAFT && existing.status !== ContentStatus.REJECTED) {
      throw new AppError(
        `Cannot delete content currently in "${existing.status}" status.`,
        400,
        'CANNOT_DELETE_LOCKED_CONTENT'
      );
    }

    // Soft deletion: Preserves historical review records, audit logs, and analytics
    await prisma.$transaction([
      prisma.contentItem.update({
        where: { id },
        data: { deletedAt: new Date() },
      }),
      prisma.activityLog.create({
        data: {
          actorId: user.id,
          action: ActivityAction.CONTENT_DELETED,
          targetType: 'ContentItem',
          targetId: id,
          description: `Archived/soft-deleted content: "${existing.title}"`,
        },
      }),
    ]);

    return true;
  }

  /**
   * Submit content draft or rejected item for Admin Review
   */
  async submitForReview(id: string, user: { id: string; role: Role; name?: string }) {
    const existing = await prisma.contentItem.findFirst({
      where: { id, deletedAt: null },
      include: {
        author: true,
        platformContents: true,
        mediaAssets: {
          include: { mediaAsset: true },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!existing) {
      throw new AppError('Content item not found.', 404, 'NOT_FOUND');
    }

    // Ownership check: Employee can only submit their own content
    if (user.role !== Role.ADMIN && existing.authorId !== user.id) {
      throw new AppError('Access denied. You cannot submit content authored by another user.', 403, 'FORBIDDEN');
    }

    // Status check
    if (existing.status === ContentStatus.PENDING_REVIEW) {
      throw new AppError('Content is already pending review.', 409, 'ALREADY_PENDING_REVIEW');
    }

    if (existing.status === ContentStatus.APPROVED || existing.status === ContentStatus.PUBLISHED) {
      throw new AppError(`Cannot submit content that is already ${existing.status}.`, 400, 'INVALID_STATUS_TRANSITION');
    }

    // Content completeness validations
    if (!existing.title || existing.title.trim().length === 0) {
      throw new AppError('Content must have a valid title before submitting.', 422, 'TITLE_REQUIRED');
    }

    if (!existing.platformContents || existing.platformContents.length === 0) {
      throw new AppError('At least one platform must be selected before submitting for review.', 422, 'PLATFORM_REQUIRED');
    }

    const hasContent = existing.platformContents.some(
      (pc) =>
        (pc.caption && pc.caption.trim().length > 0) ||
        (pc.description && pc.description.trim().length > 0) ||
        (pc.subject && pc.subject.trim().length > 0)
    );

    if (!hasContent) {
      throw new AppError('Platform content (caption, description, or subject) is required before submitting.', 422, 'CONTENT_BODY_REQUIRED');
    }

    const isResubmission = existing.status === ContentStatus.REJECTED;
    const reviewAction = isResubmission ? ReviewAction.RESUBMITTED : ReviewAction.SUBMITTED;
    const activityAction = isResubmission ? ActivityAction.CONTENT_RESUBMITTED : ActivityAction.CONTENT_SUBMITTED;

    // Construct immutable reviewed-content snapshot
    const snapshot = {
      contentItemId: id,
      title: existing.title,
      brief: existing.brief,
      contentVersion: existing.contentVersion,
      submittedAt: new Date().toISOString(),
      submittedBy: {
        id: user.id,
        name: user.name || existing.author?.name || 'Employee',
        email: existing.author?.email || '',
        role: user.role,
        jobTitle: existing.author?.jobTitle || '',
      },
      platforms: existing.platformContents.map((p) => p.platform),
      platformData: existing.platformContents.reduce((acc: any, p) => {
        acc[p.platform.toLowerCase()] = {
          platform: p.platform,
          caption: p.caption || '',
          description: p.description || '',
          subject: p.subject || '',
          hashtags: p.hashtags || '',
          charLimit: p.charLimit,
          publishStatus: p.publishStatus,
        };
        return acc;
      }, {}),
      mediaAssets: (existing.mediaAssets || []).map((cm: any) => ({
        id: cm.mediaAssetId || cm.mediaAsset?.id,
        originalFilename: cm.mediaAsset?.originalFilename || '',
        mediaType: cm.mediaAsset?.mediaType || 'IMAGE',
        mimeType: cm.mediaAsset?.mimeType || null,
        url: cm.mediaAsset?.url || '',
        secureUrl: cm.mediaAsset?.secureUrl || '',
        format: cm.mediaAsset?.format || null,
        bytes: cm.mediaAsset?.bytes || 0,
        sizeFormatted: cm.mediaAsset?.sizeFormatted || '0 B',
        width: cm.mediaAsset?.width || null,
        height: cm.mediaAsset?.height || null,
        durationSeconds: cm.mediaAsset?.durationSeconds || null,
        orderIndex: cm.orderIndex,
      })),
    };

    const updatedItem = await prisma.$transaction(async (tx) => {
      await tx.contentItem.update({
        where: { id },
        data: {
          status: ContentStatus.PENDING_REVIEW,
          submittedAt: new Date(),
          rejectionReason: null,
        },
      });

      // Immutable review record with snapshot
      await tx.contentReview.create({
        data: {
          contentItemId: id,
          submittedById: user.id,
          action: reviewAction,
          contentVersion: existing.contentVersion,
          snapshot,
        },
      });

      // Audit log
      await tx.activityLog.create({
        data: {
          actorId: user.id,
          action: activityAction,
          targetType: 'ContentItem',
          targetId: id,
          description: `${isResubmission ? 'Resubmitted' : 'Submitted'} content for review: "${existing.title}"`,
        },
      });

      return tx.contentItem.findUnique({
        where: { id },
        include: {
          author: true,
          reviewer: true,
          platformContents: true,
          mediaAssets: {
            include: { mediaAsset: true },
            orderBy: { orderIndex: 'asc' },
          },
          reviews: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });
    });

    // Notify Submitting Employee
    try {
      await notificationService.createNotification({
        userId: user.id,
        title: 'Content Submitted Successfully',
        message: `Your content "${existing.title}" has been successfully submitted for admin review. You will receive an update once the admin reviews it.`,
        type: 'CONTENT_SUBMITTED',
        linkUrl: '/content',
      });
    } catch (notifErr) {
      logger.warn({ notifErr }, 'Failed to create employee submission notification');
    }

    // Notify Admins
    try {
      await notificationService.notifyAdmins({
        title: 'New Content Awaiting Review',
        message: `${user.name || 'An employee'} has submitted "${existing.title}" for admin approval.`,
        type: 'CONTENT_REVIEW_REQUESTED',
        linkUrl: '/admin-review',
      });
    } catch (adminNotifErr) {
      logger.warn({ adminNotifErr }, 'Failed to create admin review request notification');
    }

    return this.formatContentResponse(updatedItem);
  }

  /**
   * Admin approves content in PENDING_REVIEW status with atomic concurrency protection
   */
  async approveContent(
    id: string,
    user: { id: string; role: Role; name?: string },
    expectedVersion?: number
  ) {
    if (user.role !== Role.ADMIN) {
      throw new AppError('Access denied. Only Administrators can approve content.', 403, 'FORBIDDEN');
    }

    const existing = await prisma.contentItem.findFirst({
      where: { id, deletedAt: null },
      include: {
        platformContents: true,
        mediaAssets: true,
      },
    });

    if (!existing) {
      throw new AppError('Content item not found.', 404, 'NOT_FOUND');
    }

    if (existing.status !== ContentStatus.PENDING_REVIEW) {
      if (existing.status === ContentStatus.APPROVED) {
        throw new AppError('Content has already been approved.', 400, 'ALREADY_APPROVED');
      }
      throw new AppError(
        `Only content in PENDING_REVIEW status can be approved. Current status: "${existing.status}".`,
        400,
        'CANNOT_APPROVE_NON_PENDING'
      );
    }

    // Version integrity check
    if (expectedVersion !== undefined && existing.contentVersion !== expectedVersion) {
      throw new AppError(
        `Content version mismatch: The content was modified after review (Expected v${expectedVersion}, current v${existing.contentVersion}).`,
        409,
        'VERSION_CONFLICT'
      );
    }

    // Verify submitted version matches current content version
    const lastSubmission = await prisma.contentReview.findFirst({
      where: {
        contentItemId: id,
        action: { in: [ReviewAction.SUBMITTED, ReviewAction.RESUBMITTED] },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (lastSubmission && lastSubmission.contentVersion !== existing.contentVersion) {
      throw new AppError(
        `Version integrity validation failed: submitted version (v${lastSubmission.contentVersion}) does not match current version (v${existing.contentVersion}).`,
        409,
        'VERSION_INTEGRITY_FAILED'
      );
    }

    // Atomic conditional update inside transaction
    const updatedItem = await prisma.$transaction(async (tx) => {
      const updateResult = await tx.contentItem.updateMany({
        where: {
          id,
          status: ContentStatus.PENDING_REVIEW,
          contentVersion: expectedVersion !== undefined ? expectedVersion : existing.contentVersion,
          deletedAt: null,
        },
        data: {
          status: ContentStatus.APPROVED,
          reviewerId: user.id,
          approvedAt: new Date(),
          rejectedAt: null,
          rejectionReason: null,
        },
      });

      if (updateResult.count === 0) {
        throw new AppError(
          'Concurrent decision conflict: This submission has already been reviewed, rejected, or its version has changed.',
          409,
          'CONCURRENT_DECISION_CONFLICT'
        );
      }

      // Immutable review record referencing the exact submitted snapshot
      await tx.contentReview.create({
        data: {
          contentItemId: id,
          reviewerId: user.id,
          action: ReviewAction.APPROVED,
          contentVersion: existing.contentVersion,
          snapshot: (lastSubmission?.snapshot as any) || undefined,
        },
      });

      // Audit log
      await tx.activityLog.create({
        data: {
          actorId: user.id,
          action: ActivityAction.CONTENT_APPROVED,
          targetType: 'ContentItem',
          targetId: id,
          description: `Approved content: "${existing.title}"`,
        },
      });

      return tx.contentItem.findUnique({
        where: { id },
        include: {
          author: true,
          reviewer: true,
          platformContents: true,
          mediaAssets: {
            include: { mediaAsset: true },
            orderBy: { orderIndex: 'asc' },
          },
          reviews: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });
    });

    // Notify Author ONLY after successful database transaction commit
    await notificationService.createNotification({
      userId: existing.authorId,
      title: 'Content Approved',
      message: `Your content "${existing.title}" was approved by ${user.name || 'Admin'} and is now ready for publishing.`,
      type: 'CONTENT_APPROVED',
      linkUrl: '/my-content',
    });

    return this.formatContentResponse(updatedItem);
  }

  /**
   * Admin rejects content with mandatory feedback and atomic concurrency protection
   */
  async rejectContent(
    id: string,
    user: { id: string; role: Role; name?: string },
    reason: string,
    expectedVersion?: number
  ) {
    if (user.role !== Role.ADMIN) {
      throw new AppError('Access denied. Only Administrators can reject content.', 403, 'FORBIDDEN');
    }

    const trimmedReason = reason?.trim();
    if (!trimmedReason || trimmedReason.length < 3) {
      throw new AppError('A valid rejection reason must be provided (minimum 3 characters).', 422, 'REASON_REQUIRED');
    }

    const existing = await prisma.contentItem.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      throw new AppError('Content item not found.', 404, 'NOT_FOUND');
    }

    if (existing.status !== ContentStatus.PENDING_REVIEW) {
      throw new AppError(
        `Only content in PENDING_REVIEW status can be rejected. Current status: "${existing.status}".`,
        400,
        'CANNOT_REJECT_NON_PENDING'
      );
    }

    // Version integrity check if expectedVersion passed
    if (expectedVersion !== undefined && existing.contentVersion !== expectedVersion) {
      throw new AppError(
        `Content version mismatch: The content was modified after review (Expected v${expectedVersion}, current v${existing.contentVersion}).`,
        409,
        'VERSION_CONFLICT'
      );
    }

    // Retrieve last submitted snapshot
    const lastSubmission = await prisma.contentReview.findFirst({
      where: {
        contentItemId: id,
        action: { in: [ReviewAction.SUBMITTED, ReviewAction.RESUBMITTED] },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Atomic conditional update inside transaction
    const updatedItem = await prisma.$transaction(async (tx) => {
      const updateResult = await tx.contentItem.updateMany({
        where: {
          id,
          status: ContentStatus.PENDING_REVIEW,
          contentVersion: expectedVersion !== undefined ? expectedVersion : existing.contentVersion,
          deletedAt: null,
        },
        data: {
          status: ContentStatus.REJECTED,
          reviewerId: user.id,
          rejectedAt: new Date(),
          rejectionReason: trimmedReason,
        },
      });

      if (updateResult.count === 0) {
        throw new AppError(
          'Concurrent decision conflict: This submission has already been reviewed, approved, or its version has changed.',
          409,
          'CONCURRENT_DECISION_CONFLICT'
        );
      }

      // Immutable review record referencing the exact submitted snapshot
      await tx.contentReview.create({
        data: {
          contentItemId: id,
          reviewerId: user.id,
          action: ReviewAction.REJECTED,
          reason: trimmedReason,
          contentVersion: existing.contentVersion,
          snapshot: (lastSubmission?.snapshot as any) || undefined,
        },
      });

      // Audit log
      await tx.activityLog.create({
        data: {
          actorId: user.id,
          action: ActivityAction.CONTENT_REJECTED,
          targetType: 'ContentItem',
          targetId: id,
          description: `Rejected content: "${existing.title}" with reason: "${trimmedReason}"`,
        },
      });

      return tx.contentItem.findUnique({
        where: { id },
        include: {
          author: true,
          reviewer: true,
          platformContents: true,
          mediaAssets: {
            include: { mediaAsset: true },
            orderBy: { orderIndex: 'asc' },
          },
          reviews: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });
    });

    // Notify Author ONLY after successful database transaction commit
    await notificationService.createNotification({
      userId: existing.authorId,
      title: 'Content Revision Requested',
      message: `Revisions requested for "${existing.title}": ${trimmedReason}`,
      type: 'CONTENT_REJECTED',
      linkUrl: '/my-content',
    });

    return this.formatContentResponse(updatedItem);
  }

  /**
   * Retrieve immutable review history for a content item
   */
  async getReviewHistory(id: string, user: { id: string; role: Role }) {
    const existing = await prisma.contentItem.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      throw new AppError('Content item not found.', 404, 'NOT_FOUND');
    }

    // Ownership check
    if (user.role !== Role.ADMIN && existing.authorId !== user.id) {
      throw new AppError('Access denied. You cannot view review history for content authored by another user.', 403, 'FORBIDDEN');
    }

    const reviews = await prisma.contentReview.findMany({
      where: { contentItemId: id },
      orderBy: { createdAt: 'desc' },
      include: {
        reviewer: {
          select: { id: true, name: true, role: true, jobTitle: true, avatarUrl: true },
        },
        submittedBy: {
          select: { id: true, name: true, role: true, jobTitle: true, avatarUrl: true },
        },
      },
    });

    return reviews;
  }
}

export const contentService = new ContentService();
