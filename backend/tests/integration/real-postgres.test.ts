/**
 * Real PostgreSQL Database Integration & Concurrency Verification Test Suite
 *
 * NOTE: Unlike the mocked unit/integration tests, this test suite connects
 * directly to the live PostgreSQL database instance without mocking Prisma.
 * It uses isolated test IDs and thoroughly cleans up all created records.
 */

import { prisma } from '../../src/config/database';
import { contentService } from '../../src/modules/content/content.service';
import { notificationService } from '../../src/modules/notifications/notification.service';
import { hashPassword, comparePassword } from '../../src/utils/password';
import { AppError } from '../../src/utils/response';
import {
  Role,
  ContentStatus,
  PlatformType,
  ReviewAction,
  ActivityAction,
} from '@prisma/client';
import crypto from 'crypto';

describe('Real PostgreSQL Integration & Concurrency Verification', () => {
  const runTag = `pgtest_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  // Track created entities for safe, non-destructive cleanup
  const createdUserIds: string[] = [];
  const createdContentIds: string[] = [];
  const createdMediaIds: string[] = [];

  let employeeUser1: { id: string; name: string; email: string; role: Role };
  let employeeUser2: { id: string; name: string; email: string; role: Role };
  let adminUser: { id: string; name: string; email: string; role: Role };

  beforeAll(async () => {
    // 1. Verify live connection
    await prisma.$queryRaw`SELECT 1 as live_check`;

    // 2. Seed isolated test users directly into PostgreSQL
    const emp1PassHash = await hashPassword('MHTECHIN_Emp1Pass!#');
    const emp1 = await prisma.user.create({
      data: {
        name: `Test Employee One (${runTag})`,
        email: `emp1_${runTag}@mhtechin.test`,
        passwordHash: emp1PassHash,
        role: Role.EMPLOYEE,
        jobTitle: 'Senior Cloud Engineer',
        isActive: true,
      },
    });
    createdUserIds.push(emp1.id);
    employeeUser1 = { id: emp1.id, name: emp1.name, email: emp1.email, role: emp1.role };

    const emp2PassHash = await hashPassword('MHTECHIN_Emp2Pass!#');
    const emp2 = await prisma.user.create({
      data: {
        name: `Test Employee Two (${runTag})`,
        email: `emp2_${runTag}@mhtechin.test`,
        passwordHash: emp2PassHash,
        role: Role.EMPLOYEE,
        jobTitle: 'Content Specialist',
        isActive: true,
      },
    });
    createdUserIds.push(emp2.id);
    employeeUser2 = { id: emp2.id, name: emp2.name, email: emp2.email, role: emp2.role };

    const adminPassHash = await hashPassword('MHTECHIN_AdminPass!#');
    const admin = await prisma.user.create({
      data: {
        name: `Test Admin (${runTag})`,
        email: `admin_${runTag}@mhtechin.test`,
        passwordHash: adminPassHash,
        role: Role.ADMIN,
        jobTitle: 'Head of Engineering',
        isActive: true,
      },
    });
    createdUserIds.push(admin.id);
    adminUser = { id: admin.id, name: admin.name, email: admin.email, role: admin.role };
  });

  afterAll(async () => {
    // Clean up created test entities in reverse dependency order
    try {
      if (createdContentIds.length > 0) {
        // Delete dependent activity logs for these contents
        await prisma.activityLog.deleteMany({
          where: { targetId: { in: createdContentIds } },
        });

        // Delete content reviews
        await prisma.contentReview.deleteMany({
          where: { contentItemId: { in: createdContentIds } },
        });

        // Delete content media relations
        await prisma.contentMedia.deleteMany({
          where: { contentItemId: { in: createdContentIds } },
        });

        // Delete platform contents
        await prisma.platformContent.deleteMany({
          where: { contentItemId: { in: createdContentIds } },
        });

        // Delete publishing jobs if any
        await prisma.publishingJob.deleteMany({
          where: { contentItemId: { in: createdContentIds } },
        });

        // Delete content items
        await prisma.contentItem.deleteMany({
          where: { id: { in: createdContentIds } },
        });
      }

      if (createdMediaIds.length > 0) {
        await prisma.mediaAsset.deleteMany({
          where: { id: { in: createdMediaIds } },
        });
      }

      if (createdUserIds.length > 0) {
        // Delete notifications for test users
        await prisma.notification.deleteMany({
          where: { userId: { in: createdUserIds } },
        });

        // Delete refresh tokens for test users
        await prisma.refreshToken.deleteMany({
          where: { userId: { in: createdUserIds } },
        });

        // Delete activity logs for test users
        await prisma.activityLog.deleteMany({
          where: { actorId: { in: createdUserIds } },
        });

        // Delete test users
        await prisma.user.deleteMany({
          where: { id: { in: createdUserIds } },
        });
      }
    } catch (err) {
      console.error('Error during real PostgreSQL test cleanup:', err);
    } finally {
      await prisma.$disconnect();
    }
  });

  describe('1. Database Connectivity & Schema Introspection', () => {
    it('should connect to PostgreSQL and query live schema tables', async () => {
      const tables: any = await prisma.$queryRawUnsafe(
        "SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name;"
      );
      const tableNames = tables.map((t: any) => t.table_name);

      expect(tableNames).toContain('users');
      expect(tableNames).toContain('content_items');
      expect(tableNames).toContain('platform_contents');
      expect(tableNames).toContain('content_reviews');
      expect(tableNames).toContain('refresh_tokens');
      expect(tableNames).toContain('notifications');
      expect(tableNames).toContain('activity_logs');
    });
  });

  describe('2. User Management & Authentication Operations', () => {
    it('should retrieve seeded users and verify bcrypt password hashing', async () => {
      const user = await prisma.user.findUnique({
        where: { id: employeeUser1.id },
      });

      expect(user).not.toBeNull();
      expect(user?.email).toBe(employeeUser1.email);
      expect(user?.role).toBe(Role.EMPLOYEE);

      // Verify bcrypt comparison against PostgreSQL stored hash
      const isValid = await comparePassword('MHTECHIN_Emp1Pass!#', user!.passwordHash);
      expect(isValid).toBe(true);

      const isInvalid = await comparePassword('WrongPassword123!', user!.passwordHash);
      expect(isInvalid).toBe(false);
    });

    it('should handle refresh token creation, lookup, and revocation in real PostgreSQL', async () => {
      const tokenHash = crypto.createHash('sha256').update(`token_${runTag}_1`).digest('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      // Create refresh token
      const tokenRecord = await prisma.refreshToken.create({
        data: {
          userId: employeeUser1.id,
          tokenHash,
          expiresAt,
        },
      });

      expect(tokenRecord.id).toBeDefined();
      expect(tokenRecord.revokedAt).toBeNull();

      // Revoke refresh token
      const revokedRecord = await prisma.refreshToken.update({
        where: { id: tokenRecord.id },
        data: { revokedAt: new Date() },
      });

      expect(revokedRecord.revokedAt).not.toBeNull();

      // Verify active token query ignores revoked token
      const activeTokens = await prisma.refreshToken.findMany({
        where: {
          userId: employeeUser1.id,
          tokenHash,
          revokedAt: null,
        },
      });
      expect(activeTokens.length).toBe(0);
    });
  });

  describe('3. Content Creation with Relational PlatformContents', () => {
    it('should create ContentItem with multiple PlatformContent records in PostgreSQL transaction', async () => {
      const content = await prisma.$transaction(async (tx) => {
        const item = await tx.contentItem.create({
          data: {
            title: `AI in Modern Cloud Architectures (${runTag})`,
            brief: 'Exploring enterprise cloud modernizations',
            status: ContentStatus.DRAFT,
            contentVersion: 1,
            authorId: employeeUser1.id,
            platformContents: {
              create: [
                {
                  platform: PlatformType.LINKEDIN,
                  caption: 'Enterprise AI is transforming how we architect multi-cloud solutions.',
                  hashtags: '#Cloud #AI #Architecture',
                  charLimit: 3000,
                },
                {
                  platform: PlatformType.FACEBOOK,
                  caption: 'Check out our latest insights on modern cloud infrastructure.',
                  hashtags: '#TechNews #MHTECHIN',
                  charLimit: 5000,
                },
              ],
            },
          },
          include: {
            platformContents: true,
            author: true,
          },
        });
        return item;
      });

      createdContentIds.push(content.id);

      expect(content.id).toBeDefined();
      expect(content.status).toBe(ContentStatus.DRAFT);
      expect(content.contentVersion).toBe(1);
      expect(content.platformContents.length).toBe(2);

      const platforms = content.platformContents.map((p) => p.platform);
      expect(platforms).toContain(PlatformType.LINKEDIN);
      expect(platforms).toContain(PlatformType.FACEBOOK);
    });
  });

  describe('4. Employee Ownership & Access Restrictions', () => {
    let testDraftId: string;

    beforeAll(async () => {
      const item = await prisma.contentItem.create({
        data: {
          title: `Confidential Architecture Draft (${runTag})`,
          brief: 'Internal architecture notes',
          status: ContentStatus.DRAFT,
          contentVersion: 1,
          authorId: employeeUser1.id,
          platformContents: {
            create: [
              {
                platform: PlatformType.LINKEDIN,
                caption: 'Private draft caption',
              },
            ],
          },
        },
      });
      createdContentIds.push(item.id);
      testDraftId = item.id;
    });

    it('should allow author (Employee 1) to access their own draft', async () => {
      const result = await contentService.getContentById(testDraftId, employeeUser1);
      expect(result.id).toBe(testDraftId);
      expect(result.author?.id).toBe(employeeUser1.id);
    });

    it('should reject access when another employee (Employee 2) requests Employee 1 draft', async () => {
      await expect(
        contentService.getContentById(testDraftId, employeeUser2)
      ).rejects.toThrow(AppError);

      try {
        await contentService.getContentById(testDraftId, employeeUser2);
      } catch (err: any) {
        expect(err.statusCode).toBe(403);
        expect(err.code).toBe('FORBIDDEN');
      }
    });

    it('should allow ADMIN to view any employee draft', async () => {
      const result = await contentService.getContentById(testDraftId, adminUser);
      expect(result.id).toBe(testDraftId);
      expect(result.author?.id).toBe(employeeUser1.id);
    });
  });

  describe('5. Content Submission & Immutable Snapshot Persistence', () => {
    let submittableContentId: string;

    beforeAll(async () => {
      const item = await prisma.contentItem.create({
        data: {
          title: `Autonomous Systems in 2026 (${runTag})`,
          brief: 'A deep dive into real-time automation pipelines',
          status: ContentStatus.DRAFT,
          contentVersion: 1,
          authorId: employeeUser1.id,
          platformContents: {
            create: [
              {
                platform: PlatformType.LINKEDIN,
                caption: 'Autonomous systems require zero-drift consistency and observable workflows.',
                hashtags: '#Automation #Engineering',
              },
            ],
          },
        },
      });
      createdContentIds.push(item.id);
      submittableContentId = item.id;
    });

    it('should transition draft to PENDING_REVIEW and store immutable snapshot JSON in PostgreSQL', async () => {
      const submitted = await contentService.submitForReview(submittableContentId, employeeUser1);

      expect(submitted.status.toUpperCase()).toBe(ContentStatus.PENDING_REVIEW);

      // Verify PostgreSQL database record directly
      const dbItem = await prisma.contentItem.findUnique({
        where: { id: submittableContentId },
        include: { reviews: true },
      });

      expect(dbItem?.status).toBe(ContentStatus.PENDING_REVIEW);
      expect(dbItem?.submittedAt).not.toBeNull();
      expect(dbItem?.reviews.length).toBeGreaterThan(0);

      const reviewRecord = dbItem?.reviews[0];
      expect(reviewRecord?.action).toBe(ReviewAction.SUBMITTED);
      expect(reviewRecord?.contentVersion).toBe(1);

      // Validate JSON snapshot stored in PostgreSQL jsonb column
      const snapshot: any = reviewRecord?.snapshot;
      expect(snapshot).toBeDefined();
      expect(snapshot.title).toBe(`Autonomous Systems in 2026 (${runTag})`);
      expect(snapshot.submittedBy.id).toBe(employeeUser1.id);
      expect(snapshot.platforms).toContain('LINKEDIN');
    });

    it('should prevent resubmitting content that is already pending review', async () => {
      await expect(
        contentService.submitForReview(submittableContentId, employeeUser1)
      ).rejects.toThrow(AppError);

      try {
        await contentService.submitForReview(submittableContentId, employeeUser1);
      } catch (err: any) {
        expect(err.statusCode).toBe(409);
        expect(err.code).toBe('ALREADY_PENDING_REVIEW');
      }
    });
  });

  describe('6. Approval Workflow & Notification Persistence', () => {
    let approvableContentId: string;

    beforeAll(async () => {
      const item = await prisma.contentItem.create({
        data: {
          title: `Next-Gen Edge Computing (${runTag})`,
          brief: 'Edge computing distributed architecture',
          status: ContentStatus.DRAFT,
          contentVersion: 1,
          authorId: employeeUser1.id,
          platformContents: {
            create: [
              {
                platform: PlatformType.LINKEDIN,
                caption: 'Edge infrastructure delivers ultra-low latency compute.',
                hashtags: '#Edge #Cloud #Compute',
              },
            ],
          },
        },
      });
      createdContentIds.push(item.id);
      approvableContentId = item.id;

      // Submit so it is PENDING_REVIEW
      await contentService.submitForReview(approvableContentId, employeeUser1);
    });

    it('should reject approval from a non-admin employee', async () => {
      await expect(
        contentService.approveContent(approvableContentId, employeeUser2, 1)
      ).rejects.toThrow(AppError);

      try {
        await contentService.approveContent(approvableContentId, employeeUser2, 1);
      } catch (err: any) {
        expect(err.statusCode).toBe(403);
        expect(err.code).toBe('FORBIDDEN');
      }
    });

    it('should allow Admin to approve content and persist review record + notification in PostgreSQL', async () => {
      const approved = await contentService.approveContent(approvableContentId, adminUser, 1);

      expect(approved.status.toUpperCase()).toBe(ContentStatus.APPROVED);
      expect(approved.reviewer?.id).toBe(adminUser.id);
      expect(approved.approvedAt).toBeDefined();

      // Verify PostgreSQL database state directly
      const dbItem = await prisma.contentItem.findUnique({
        where: { id: approvableContentId },
        include: { reviews: { orderBy: { createdAt: 'desc' } } },
      });

      expect(dbItem?.status).toBe(ContentStatus.APPROVED);
      expect(dbItem?.reviewerId).toBe(adminUser.id);
      expect(dbItem?.approvedAt).not.toBeNull();

      // Check ContentReview table has the APPROVED action
      const latestReview = dbItem?.reviews[0];
      expect(latestReview?.action).toBe(ReviewAction.APPROVED);
      expect(latestReview?.reviewerId).toBe(adminUser.id);

      // Verify notification created in PostgreSQL notifications table
      const notifications = await prisma.notification.findMany({
        where: { userId: employeeUser1.id },
        orderBy: { createdAt: 'desc' },
      });

      expect(notifications.length).toBeGreaterThan(0);
      const approvalNotification = notifications.find((n) =>
        n.title.includes('Approved') || n.message.includes('approved')
      );
      expect(approvalNotification).toBeDefined();
    });
  });

  describe('7. Concurrency & Version Conflict Protection', () => {
    let raceContentId: string;

    beforeEach(async () => {
      const item = await prisma.contentItem.create({
        data: {
          title: `Concurrent Decision Test Item (${runTag}_${Math.random()})`,
          brief: 'Testing concurrent decision handling',
          status: ContentStatus.DRAFT,
          contentVersion: 1,
          authorId: employeeUser1.id,
          platformContents: {
            create: [
              {
                platform: PlatformType.LINKEDIN,
                caption: 'Concurrent test content body',
              },
            ],
          },
        },
      });
      createdContentIds.push(item.id);
      raceContentId = item.id;

      await contentService.submitForReview(raceContentId, employeeUser1);
    });

    it('should preserve atomic decision integrity when two approval requests execute concurrently', async () => {
      // Simulate two simultaneous approval attempts with the same expectedVersion
      const [attemptA, attemptB] = await Promise.allSettled([
        contentService.approveContent(raceContentId, adminUser, 1),
        contentService.approveContent(raceContentId, adminUser, 1),
      ]);

      const fulfilled = [attemptA, attemptB].filter((r) => r.status === 'fulfilled');
      const rejected = [attemptA, attemptB].filter((r) => r.status === 'rejected');

      // Exactly ONE request must succeed; the competing request must be rejected
      expect(fulfilled.length).toBe(1);
      expect(rejected.length).toBe(1);

      // Verify rejection reason is a 409 conflict or 400 invalid status
      const rejectionReason: any = (rejected[0] as PromiseRejectedResult).reason;
      expect([400, 409]).toContain(rejectionReason.statusCode);

      // Verify final database state remains clean with exactly one APPROVED review
      const reviews = await prisma.contentReview.findMany({
        where: {
          contentItemId: raceContentId,
          action: ReviewAction.APPROVED,
        },
      });
      expect(reviews.length).toBe(1);
    });

    it('should reject approval when version mismatch occurs (optimistic locking)', async () => {
      // Pass stale expectedVersion (e.g. version 99 while item is version 1)
      await expect(
        contentService.approveContent(raceContentId, adminUser, 99)
      ).rejects.toThrow(AppError);

      try {
        await contentService.approveContent(raceContentId, adminUser, 99);
      } catch (err: any) {
        expect(err.statusCode).toBe(409);
        expect(err.code).toBe('VERSION_CONFLICT');
      }
    });
  });

  describe('8. Soft Deletion & Review History Retention (Data Integrity)', () => {
    it('should retain review history records in PostgreSQL even when content is soft-deleted', async () => {
      const item = await prisma.contentItem.create({
        data: {
          title: `Audit Retention Verification Item (${runTag})`,
          brief: 'Verifying historical audit records survive soft deletion',
          status: ContentStatus.DRAFT,
          contentVersion: 1,
          authorId: employeeUser1.id,
          platformContents: {
            create: [
              {
                platform: PlatformType.LINKEDIN,
                caption: 'Audit retention caption',
              },
            ],
          },
        },
      });
      createdContentIds.push(item.id);

      // Submit content to generate ContentReview record
      await contentService.submitForReview(item.id, employeeUser1);

      const reviewCountBefore = await prisma.contentReview.count({
        where: { contentItemId: item.id },
      });
      expect(reviewCountBefore).toBe(1);

      // Soft delete content item
      await prisma.contentItem.update({
        where: { id: item.id },
        data: { deletedAt: new Date() },
      });

      // Verify content is excluded from standard active queries
      const activeItem = await prisma.contentItem.findFirst({
        where: { id: item.id, deletedAt: null },
      });
      expect(activeItem).toBeNull();

      // Verify review history remains 100% intact in PostgreSQL
      const reviewCountAfter = await prisma.contentReview.count({
        where: { contentItemId: item.id },
      });
      expect(reviewCountAfter).toBe(1);

      const reviewRecord = await prisma.contentReview.findFirst({
        where: { contentItemId: item.id },
      });
      expect(reviewRecord?.action).toBe(ReviewAction.SUBMITTED);
      expect(reviewRecord?.contentItemId).toBe(item.id);
    });
  });
});
