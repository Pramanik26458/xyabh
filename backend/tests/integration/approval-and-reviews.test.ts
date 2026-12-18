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

describe('Phase 3: Admin Review, Approval Workflow & Rejection Feedback Integration Tests', () => {
  let employeeUser: any;
  let employeeToken: string;
  let otherEmployeeUser: any;
  let otherEmployeeToken: string;
  let adminUser: any;
  let adminToken: string;

  beforeEach(async () => {
    mockPrisma.reset();

    employeeUser = await mockPrisma.user.create({
      data: {
        id: 'usr-employee-alex',
        name: 'Alex Vance',
        email: 'alex@mhtechin.com',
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

    otherEmployeeUser = await mockPrisma.user.create({
      data: {
        id: 'usr-employee-priya',
        name: 'Priya Sharma',
        email: 'priya@mhtechin.com',
        role: Role.EMPLOYEE,
        jobTitle: 'Frontend Engineer',
        isActive: true,
      },
    });
    otherEmployeeToken = generateAccessToken({
      sub: otherEmployeeUser.id,
      email: otherEmployeeUser.email,
      role: Role.EMPLOYEE,
      name: otherEmployeeUser.name,
    });

    adminUser = await mockPrisma.user.create({
      data: {
        id: 'usr-admin-marcus',
        name: 'Marcus Brody',
        email: 'marcus.admin@mhtechin.com',
        role: Role.ADMIN,
        jobTitle: 'VP of Engineering',
        isActive: true,
      },
    });
    adminToken = generateAccessToken({
      sub: adminUser.id,
      email: adminUser.email,
      role: Role.ADMIN,
      name: adminUser.name,
    });
  });

  describe('Employee Content Submission (POST /api/v1/content/:id/submit)', () => {
    it('should allow employee to submit their own draft for review, dispatching admin notification', async () => {
      // 1. Create draft
      const draft = await mockPrisma.contentItem.create({
        data: {
          title: 'AI Microservices in Go',
          brief: 'Enterprise Go service patterns',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });
      await mockPrisma.platformContent.create({
        data: {
          contentItemId: draft.id,
          platform: PlatformType.LINKEDIN,
          caption: 'Building high throughput microservices with Go and gRPC.',
        },
      });

      // 2. Submit for review
      const res = await request(app)
        .post(`/api/v1/content/${draft.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('pending_review');
      expect(res.body.data.submittedAt).toBeDefined();

      // Verify immutable review record was created
      const reviews = mockPrisma.contentReviews.filter((r) => r.contentItemId === draft.id);
      expect(reviews.length).toBe(1);
      expect(reviews[0].action).toBe(ReviewAction.SUBMITTED);
      expect(reviews[0].submittedById).toBe(employeeUser.id);
      expect(reviews[0].contentVersion).toBe(1);

      // Verify Admin received notification
      const adminNotifs = mockPrisma.notifications.filter((n) => n.userId === adminUser.id);
      expect(adminNotifs.length).toBeGreaterThanOrEqual(1);
      expect(adminNotifs[0].title).toBe('Content Submitted for Review');
    });

    it('CRITICAL: should FORBID employee from submitting content authored by another user (403 FORBIDDEN)', async () => {
      const priyaDraft = await mockPrisma.contentItem.create({
        data: {
          title: 'Priya Private AI Roadmap',
          status: ContentStatus.DRAFT,
          authorId: otherEmployeeUser.id,
        },
      });
      await mockPrisma.platformContent.create({
        data: {
          contentItemId: priyaDraft.id,
          platform: PlatformType.LINKEDIN,
          caption: 'Secret roadmap.',
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${priyaDraft.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`); // Alex trying to submit Priya's draft

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('should reject submission if content has empty/missing title with 422', async () => {
      const draft = await mockPrisma.contentItem.create({
        data: {
          title: '   ',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${draft.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(422);
      expect(res.body.error.code).toBe('TITLE_REQUIRED');
    });

    it('should reject submission if no target platforms are configured with 422', async () => {
      const draft = await mockPrisma.contentItem.create({
        data: {
          title: 'Orphan Content Without Platforms',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${draft.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(422);
      expect(res.body.error.code).toBe('PLATFORM_REQUIRED');
    });

    it('should reject submission if all platform contents are empty with 422', async () => {
      const draft = await mockPrisma.contentItem.create({
        data: {
          title: 'Blank Captions Post',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });
      await mockPrisma.platformContent.create({
        data: {
          contentItemId: draft.id,
          platform: PlatformType.LINKEDIN,
          caption: '',
          description: '',
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${draft.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(422);
      expect(res.body.error.code).toBe('CONTENT_BODY_REQUIRED');
    });

    it('should prevent duplicate submissions when content is already in PENDING_REVIEW (409 Conflict)', async () => {
      const pendingItem = await mockPrisma.contentItem.create({
        data: {
          title: 'Already Pending Post',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
        },
      });
      await mockPrisma.platformContent.create({
        data: {
          contentItemId: pendingItem.id,
          platform: PlatformType.INSTAGRAM,
          caption: 'Already waiting for admin approval.',
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${pendingItem.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ALREADY_PENDING_REVIEW');
    });

    it('CRITICAL: should PREVENT employee from modifying content while in PENDING_REVIEW status', async () => {
      const pendingItem = await mockPrisma.contentItem.create({
        data: {
          title: 'Locked Pending Post',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .patch(`/api/v1/content/${pendingItem.id}`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({ title: 'Silently modified title' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('CANNOT_EDIT_LOCKED_CONTENT');
    });

    it('CRITICAL: should PREVENT employee from deleting content while in PENDING_REVIEW status', async () => {
      const pendingItem = await mockPrisma.contentItem.create({
        data: {
          title: 'Locked Pending Post',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .delete(`/api/v1/content/${pendingItem.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('CANNOT_DELETE_LOCKED_CONTENT');
    });
  });

  describe('Admin Review Queue & Approvals (POST /api/v1/content/:id/approve)', () => {
    it('should allow ADMIN to retrieve the pending review queue', async () => {
      await mockPrisma.contentItem.create({
        data: {
          title: 'Item 1 Pending',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
        },
      });
      await mockPrisma.contentItem.create({
        data: {
          title: 'Item 2 Draft',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .get('/api/v1/content/pending')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].title).toBe('Item 1 Pending');
    });

    it('should block non-admin employee from accessing pending queue (403 FORBIDDEN)', async () => {
      const res = await request(app)
        .get('/api/v1/content/pending')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('should allow ADMIN to approve pending content, creating review record and notifying author', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Cloud Native Kubernetes Strategy',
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
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${item.id}/approve`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('approved');
      expect(res.body.data.approvedAt).toBeDefined();
      expect(res.body.data.reviewer.id).toBe(adminUser.id);

      // Verify approval review history record
      const reviews = mockPrisma.contentReviews.filter((r) => r.contentItemId === item.id);
      expect(reviews.length).toBe(2);
      expect(reviews[1].action).toBe(ReviewAction.APPROVED);
      expect(reviews[1].reviewerId).toBe(adminUser.id);

      // Verify employee received approval notification
      const empNotifs = mockPrisma.notifications.filter((n) => n.userId === employeeUser.id);
      expect(empNotifs.length).toBe(1);
      expect(empNotifs[0].title).toBe('Content Approved');
    });

    it('CRITICAL: should BLOCK employee from approving content (403 FORBIDDEN)', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Sneaky Self-Approval Post',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${item.id}/approve`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('should reject approving non-pending content with 400 CANNOT_APPROVE_NON_PENDING', async () => {
      const draft = await mockPrisma.contentItem.create({
        data: {
          title: 'Still A Draft Post',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${draft.id}/approve`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('CANNOT_APPROVE_NON_PENDING');
    });

    it('should reject duplicate approvals with 400 ALREADY_APPROVED', async () => {
      const approvedItem = await mockPrisma.contentItem.create({
        data: {
          title: 'Already Approved Post',
          status: ContentStatus.APPROVED,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${approvedItem.id}/approve`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('ALREADY_APPROVED');
    });

    it('VERSION INTEGRITY: should reject approval if expectedVersion does not match current version (409 VERSION_CONFLICT)', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Versioned Post',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
          contentVersion: 3,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${item.id}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ expectedVersion: 2 }); // Stale version reviewed

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('VERSION_CONFLICT');
    });
  });

  describe('Admin Rejection & Revision Workflow (POST /api/v1/content/:id/reject)', () => {
    it('should reject pending content with mandatory constructive feedback, notifying author', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Draft Lacking Citations',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
          contentVersion: 1,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${item.id}/reject`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          reason: 'Please add references to MHTECHIN whitepapers and include a call to action.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('rejected');
      expect(res.body.data.rejectionReason).toContain('whitepapers');
      expect(res.body.data.rejectedAt).toBeDefined();

      // Verify review record
      const reviews = mockPrisma.contentReviews.filter((r) => r.contentItemId === item.id);
      expect(reviews.length).toBe(1);
      expect(reviews[0].action).toBe(ReviewAction.REJECTED);
      expect(reviews[0].reason).toContain('whitepapers');

      // Verify notification
      const empNotifs = mockPrisma.notifications.filter((n) => n.userId === employeeUser.id);
      expect(empNotifs.length).toBe(1);
      expect(empNotifs[0].title).toBe('Content Revision Requested');
    });

    it('should reject rejection attempt without reason or reason under 3 characters with 422', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Pending Post',
          status: ContentStatus.PENDING_REVIEW,
          authorId: employeeUser.id,
        },
      });

      const res = await request(app)
        .post(`/api/v1/content/${item.id}/reject`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'no' });

      expect(res.status).toBe(422);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('WORKFLOW: should allow author to edit rejected content (incrementing version) and resubmit', async () => {
      // 1. Existing rejected item
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Original Post',
          status: ContentStatus.REJECTED,
          rejectionReason: 'Needs more technical depth.',
          authorId: employeeUser.id,
          contentVersion: 1,
        },
      });
      await mockPrisma.platformContent.create({
        data: {
          contentItemId: item.id,
          platform: PlatformType.LINKEDIN,
          caption: 'Original short caption',
        },
      });

      // 2. Author edits rejected content
      const patchRes = await request(app)
        .patch(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          title: 'Revised Technical Post',
          platformData: {
            LINKEDIN: {
              caption: 'Revised in-depth architecture analysis with deep technical specs.',
            },
          },
        });

      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.contentVersion).toBe(2);

      // 3. Author resubmits
      const submitRes = await request(app)
        .post(`/api/v1/content/${item.id}/submit`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(submitRes.status).toBe(200);
      expect(submitRes.body.data.status).toBe('pending_review');
      expect(submitRes.body.data.rejectionReason).toBeNull(); // Cleared on resubmission

      // Verify review trail contains RESUBMITTED with version 2
      const reviews = mockPrisma.contentReviews.filter((r) => r.contentItemId === item.id);
      expect(reviews.length).toBe(1);
      expect(reviews[0].action).toBe(ReviewAction.RESUBMITTED);
      expect(reviews[0].contentVersion).toBe(2);
    });
  });

  describe('Review History & Audit Trail (GET /api/v1/content/:id/reviews)', () => {
    it('should return chronological immutable review events for author and admin', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Audited Post',
          status: ContentStatus.APPROVED,
          authorId: employeeUser.id,
        },
      });

      await mockPrisma.contentReview.create({
        data: {
          contentItemId: item.id,
          submittedById: employeeUser.id,
          action: ReviewAction.SUBMITTED,
          contentVersion: 1,
        },
      });

      await mockPrisma.contentReview.create({
        data: {
          contentItemId: item.id,
          reviewerId: adminUser.id,
          action: ReviewAction.APPROVED,
          contentVersion: 1,
        },
      });

      const res = await request(app)
        .get(`/api/v1/content/${item.id}/reviews`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(2);
    });

    it('CRITICAL: should FORBID unauthorized employee from viewing another author review history (403 FORBIDDEN)', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          title: 'Priya Private Reviews',
          status: ContentStatus.DRAFT,
          authorId: otherEmployeeUser.id,
        },
      });

      const res = await request(app)
        .get(`/api/v1/content/${item.id}/reviews`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('In-App Persistent Notifications Module (/api/v1/notifications)', () => {
    it('should list notifications for authenticated user, supporting unread filter and unread count', async () => {
      await mockPrisma.notification.create({
        data: {
          userId: employeeUser.id,
          title: 'Welcome',
          message: 'Welcome to MHTECHIN platform.',
          type: 'INFO',
          isRead: true,
        },
      });

      await mockPrisma.notification.create({
        data: {
          userId: employeeUser.id,
          title: 'Approval Alert',
          message: 'Your draft has been approved.',
          type: 'CONTENT_APPROVED',
          isRead: false,
        },
      });

      // 1. Get unread count
      const countRes = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(countRes.status).toBe(200);
      expect(countRes.body.data.unreadCount).toBe(1);

      // 2. List notifications
      const listRes = await request(app)
        .get('/api/v1/notifications')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBe(2);
    });

    it('should allow user to mark notification as read and mark all as read', async () => {
      const notif1 = await mockPrisma.notification.create({
        data: {
          userId: employeeUser.id,
          title: 'Notification 1',
          message: 'Test message 1',
          isRead: false,
        },
      });
      const notif2 = await mockPrisma.notification.create({
        data: {
          userId: employeeUser.id,
          title: 'Notification 2',
          message: 'Test message 2',
          isRead: false,
        },
      });

      // Mark single as read
      const singleRes = await request(app)
        .patch(`/api/v1/notifications/${notif1.id}/read`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(singleRes.status).toBe(200);
      expect(singleRes.body.data.isRead).toBe(true);

      // Mark all as read
      const allRes = await request(app)
        .patch('/api/v1/notifications/read-all')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(allRes.status).toBe(200);

      // Verify unread count is 0
      const countRes = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${employeeToken}`);
      expect(countRes.body.data.unreadCount).toBe(0);
    });

    it('CRITICAL: should FORBID user from marking another user notification as read (403 FORBIDDEN)', async () => {
      const priyaNotif = await mockPrisma.notification.create({
        data: {
          userId: otherEmployeeUser.id,
          title: 'Priya Secret Alert',
          message: 'Secret message',
          isRead: false,
        },
      });

      const res = await request(app)
        .patch(`/api/v1/notifications/${priyaNotif.id}/read`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });
  });
});
