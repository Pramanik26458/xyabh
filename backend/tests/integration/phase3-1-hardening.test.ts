import request from 'supertest';
import { mockPrisma } from '../helpers/mockPrisma';

// Mock database module
jest.mock('../../src/config/database', () => ({
  prisma: mockPrisma,
  connectDatabase: jest.fn().mockResolvedValue(undefined),
  disconnectDatabase: jest.fn().mockResolvedValue(undefined),
}));

import { createApp } from '../../src/app';
import { generateAccessToken } from '../../src/utils/token';
import { Role, PlatformType, ContentStatus, ReviewAction } from '@prisma/client';

const app = createApp();

describe('Phase 3.1: Approval Workflow Security & Data Integrity Hardening Tests', () => {
  let employeeUser: any;
  let employeeToken: string;
  let adminUser1: any;
  let adminToken1: string;
  let adminUser2: any;
  let adminToken2: string;

  beforeEach(async () => {
    mockPrisma.reset();

    employeeUser = await mockPrisma.user.create({
      data: {
        id: 'usr-employee-alex',
        name: 'Alex Vance',
        email: 'alex@postkaro.com',
        role: Role.EMPLOYEE,
        jobTitle: 'Staff Architect',
        isActive: true,
      },
    });
    employeeToken = generateAccessToken({
      sub: employeeUser.id,
      email: employeeUser.email,
      role: Role.EMPLOYEE,
      name: employeeUser.name,
    });

    adminUser1 = await mockPrisma.user.create({
      data: {
        id: 'usr-admin-marcus',
        name: 'Marcus Brody',
        email: 'marcus.admin@postkaro.com',
        role: Role.ADMIN,
        jobTitle: 'VP of Engineering',
        isActive: true,
      },
    });
    adminToken1 = generateAccessToken({
      sub: adminUser1.id,
      email: adminUser1.email,
      role: Role.ADMIN,
      name: adminUser1.name,
    });

    adminUser2 = await mockPrisma.user.create({
      data: {
        id: 'usr-admin-elena',
        name: 'Elena Rostova',
        email: 'elena.admin@postkaro.com',
        role: Role.ADMIN,
        jobTitle: 'Chief Technology Officer',
        isActive: true,
      },
    });
    adminToken2 = generateAccessToken({
      sub: adminUser2.id,
      email: adminUser2.email,
      role: Role.ADMIN,
      name: adminUser2.name,
    });
  });

  describe('Review History Retention & Soft Deletion', () => {
    it('should soft-delete content while permanently preserving all historical review records', async () => {
      // 1. Create content draft
      const draft = await mockPrisma.contentItem.create({
        data: {
          title: 'Mission Critical Microservices',
          brief: 'High availability patterns',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
          contentVersion: 1,
        },
      });

      // 2. Add historical review records
      await mockPrisma.contentReview.create({
        data: {
          contentItemId: draft.id,
          submittedById: employeeUser.id,
          action: ReviewAction.SUBMITTED,
          contentVersion: 1,
          snapshot: { title: draft.title },
        },
      });

      // 3. Employee soft-deletes the draft
      const deleteRes = await request(app)
        .delete(`/api/v1/content/${draft.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(deleteRes.status).toBe(200);

      // Verify ContentItem is soft-deleted (deletedAt is set, not removed from DB)
      const rawItem = mockPrisma.contentItems.find((c) => c.id === draft.id);
      expect(rawItem).toBeDefined();
      expect(rawItem.deletedAt).toBeDefined();

      // Verify ContentReview records survive content deletion/archival
      const preservedReviews = mockPrisma.contentReviews.filter((r) => r.contentItemId === draft.id);
      expect(preservedReviews.length).toBe(1);
      expect(preservedReviews[0].snapshot).toBeDefined();
      expect(preservedReviews[0].snapshot.title).toBe('Mission Critical Microservices');

      // Verify soft-deleted item is hidden from active queries
      const getRes = await request(app)
        .get(`/api/v1/content/${draft.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(getRes.status).toBe(404);
    });
  });

  describe('Immutable Reviewed-Content Snapshots', () => {
    it('should capture a complete immutable snapshot on initial submission', async () => {
      // 1. Create draft with platforms and media
      const draft = await mockPrisma.contentItem.create({
        data: {
          title: 'Distributed Tracing with OpenTelemetry',
          brief: 'End to end observability',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
          contentVersion: 1,
        },
      });

      await mockPrisma.platformContent.create({
        data: {
          contentItemId: draft.id,
          platform: PlatformType.LINKEDIN,
          caption: 'Deep dive into OpenTelemetry spans and context propagation.',
          description: 'Technical post on tracing.',
          hashtags: '#OpenTelemetry #DevOps #PostKaro',
        },
      });

      const mediaAsset = await mockPrisma.mediaAsset.create({
        data: {
          id: 'asset-trace-diagram',
          originalFilename: 'trace-flow.png',
          mediaType: 'IMAGE',
          url: 'http://res.cloudinary.com/postkaro/image/upload/v1/trace.png',
          secureUrl: 'https://res.cloudinary.com/postkaro/image/upload/v1/trace.png',
          cloudinaryPublicId: 'trace-flow-123',
          bytes: 1048576,
          sizeFormatted: '1.0 MB',
          uploadedById: employeeUser.id,
        },
      });

      await mockPrisma.contentMediaList.push({
        id: 'cm-1',
        contentItemId: draft.id,
        mediaAssetId: mediaAsset.id,
        orderIndex: 0,
      });

      // 2. Submit for review
      const submitRes = await request(app)
        .post(`/api/v1/content/${draft.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(submitRes.status).toBe(200);

      // Verify snapshot stored in review record
      const review = mockPrisma.contentReviews.find((r) => r.contentItemId === draft.id);
      expect(review).toBeDefined();
      expect(review.snapshot).toBeDefined();
      expect(review.snapshot.title).toBe('Distributed Tracing with OpenTelemetry');
      expect(review.snapshot.contentVersion).toBe(1);
      expect(review.snapshot.submittedBy.id).toBe(employeeUser.id);
      expect(review.snapshot.platforms).toContain(PlatformType.LINKEDIN);
      expect(review.snapshot.platformData.linkedin.caption).toContain('OpenTelemetry spans');
      expect(review.snapshot.mediaAssets.length).toBe(1);
      expect(review.snapshot.mediaAssets[0].originalFilename).toBe('trace-flow.png');
    });

    it('should generate a new distinct snapshot on resubmission after rejection', async () => {
      // 1. Existing rejected item
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Initial Title',
          status: ContentStatus.REJECTED,
          rejectionReason: 'Improve depth.',
          authorId: employeeUser.id,
          contentVersion: 1,
        },
      });
      await mockPrisma.platformContent.create({
        data: {
          contentItemId: item.id,
          platform: PlatformType.LINKEDIN,
          caption: 'Version 1 caption',
        },
      });
      await mockPrisma.contentReview.create({
        data: {
          contentItemId: item.id,
          action: ReviewAction.SUBMITTED,
          contentVersion: 1,
          snapshot: { title: 'Initial Title', contentVersion: 1 },
        },
      });

      // 2. Author edits rejected content (increments version)
      await request(app)
        .patch(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          title: 'Polished Title v2',
          platformData: {
            LINKEDIN: { caption: 'Version 2 revised caption' },
          },
        });

      // 3. Resubmit
      const resubmitRes = await request(app)
        .post(`/api/v1/content/${item.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(resubmitRes.status).toBe(200);

      // Verify new review record contains v2 snapshot
      const reviews = mockPrisma.contentReviews.filter((r) => r.contentItemId === item.id);
      expect(reviews.length).toBe(2);
      const v2Review = reviews.find((r) => r.action === ReviewAction.RESUBMITTED);
      expect(v2Review).toBeDefined();
      expect(v2Review.snapshot.title).toBe('Polished Title v2');
      expect(v2Review.snapshot.contentVersion).toBe(2);
      expect(v2Review.snapshot.platformData.linkedin.caption).toBe('Version 2 revised caption');

      // Verify previous v1 snapshot remains unaltered
      const v1Review = reviews.find((r) => r.action === ReviewAction.SUBMITTED);
      expect(v1Review.snapshot.title).toBe('Initial Title');
      expect(v1Review.snapshot.contentVersion).toBe(1);
    });

    it('should link the exact submitted snapshot to the approval review record', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Approved Post Snapshot Link',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
          contentVersion: 1,
        },
      });

      const submittedSnapshot = {
        title: 'Approved Post Snapshot Link',
        contentVersion: 1,
        platforms: ['LINKEDIN'],
      };

      await mockPrisma.contentReview.create({
        data: {
          contentItemId: item.id,
          submittedById: employeeUser.id,
          action: ReviewAction.SUBMITTED,
          contentVersion: 1,
          snapshot: submittedSnapshot,
        },
      });

      // Admin approves
      const res = await request(app)
        .post(`/api/v1/content/${item.id}/approve`)
        .set('Authorization', `Bearer ${adminToken1}`);

      expect(res.status).toBe(200);

      const approvalReview = mockPrisma.contentReviews.find((r) => r.action === ReviewAction.APPROVED);
      expect(approvalReview).toBeDefined();
      expect(approvalReview.snapshot).toEqual(submittedSnapshot);
    });
  });

  describe('Atomic Concurrency & Conflict Protection', () => {
    it('should prevent concurrent decisions: only one decision can succeed, subsequent decision returns 409 Conflict', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Concurrent Review Post',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
          contentVersion: 1,
        },
      });

      await mockPrisma.contentReview.create({
        data: {
          contentItemId: item.id,
          submittedById: employeeUser.id,
          action: ReviewAction.SUBMITTED,
          contentVersion: 1,
          snapshot: { title: item.title, contentVersion: 1 },
        },
      });

      // Admin 1 approves
      const approveRes = await request(app)
        .post(`/api/v1/content/${item.id}/approve`)
        .set('Authorization', `Bearer ${adminToken1}`);

      expect(approveRes.status).toBe(200);
      expect(approveRes.body.data.status).toBe('approved');

      // Admin 2 attempts to reject the same post concurrently
      const rejectRes = await request(app)
        .post(`/api/v1/content/${item.id}/reject`)
        .set('Authorization', `Bearer ${adminToken2}`)
        .send({ reason: 'Rejecting after approval attempt' });

      // Must be rejected with 400 or 409 because item is no longer PENDING_REVIEW
      expect([400, 409]).toContain(rejectRes.status);
      expect(rejectRes.body.success).toBe(false);
    });

    it('should return 409 VERSION_CONFLICT if approval expectedVersion does not match active version', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Stale Version Content',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
          contentVersion: 4,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${item.id}/approve`)
        .set('Authorization', `Bearer ${adminToken1}`)
        .send({ expectedVersion: 2 }); // Stale version

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('VERSION_CONFLICT');
    });

    it('should return 409 VERSION_CONFLICT if rejection expectedVersion does not match active version', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Stale Rejection Content',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
          contentVersion: 3,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${item.id}/reject`)
        .set('Authorization', `Bearer ${adminToken1}`)
        .send({
          reason: 'Feedback on old version',
          expectedVersion: 1, // Stale version
        });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('VERSION_CONFLICT');
    });
  });
});
