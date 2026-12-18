import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/database';
import { generateAccessToken } from '../../src/utils/token';
import { hashPassword } from '../../src/utils/password';
import { Role } from '@prisma/client';

const app = createApp();

describe('Notification "Read All" & User Isolation Real PostgreSQL Integration Tests', () => {
  const runTag = `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  // Track entities created for cleanup
  const createdUserIds: string[] = [];
  const createdNotificationIds: string[] = [];

  let employeeA: { id: string; name: string; email: string; role: Role };
  let employeeB: { id: string; name: string; email: string; role: Role };
  let adminUser: { id: string; name: string; email: string; role: Role };

  let tokenA: string;
  let tokenB: string;
  let tokenAdmin: string;

  beforeAll(async () => {
    // 1. Verify live PostgreSQL connection
    await prisma.$queryRaw`SELECT 1 as live_check`;

    // 2. Seed Employee A
    const passHashA = await hashPassword('MHTECHIN_EmpAPass!#');
    const userA = await prisma.user.create({
      data: {
        name: `Employee A (${runTag})`,
        email: `emp_a_${runTag}@mhtechin.test`,
        passwordHash: passHashA,
        role: Role.EMPLOYEE,
        jobTitle: 'Cloud Solutions Specialist',
        isActive: true,
      },
    });
    createdUserIds.push(userA.id);
    employeeA = { id: userA.id, name: userA.name, email: userA.email, role: userA.role };
    tokenA = generateAccessToken({
      sub: userA.id,
      email: userA.email,
      role: Role.EMPLOYEE,
      name: userA.name,
    });

    // 3. Seed Employee B
    const passHashB = await hashPassword('MHTECHIN_EmpBPass!#');
    const userB = await prisma.user.create({
      data: {
        name: `Employee B (${runTag})`,
        email: `emp_b_${runTag}@mhtechin.test`,
        passwordHash: passHashB,
        role: Role.EMPLOYEE,
        jobTitle: 'Frontend Developer',
        isActive: true,
      },
    });
    createdUserIds.push(userB.id);
    employeeB = { id: userB.id, name: userB.name, email: userB.email, role: userB.role };
    tokenB = generateAccessToken({
      sub: userB.id,
      email: userB.email,
      role: Role.EMPLOYEE,
      name: userB.name,
    });

    // 4. Seed Admin
    const passHashAdmin = await hashPassword('MHTECHIN_AdminPass!#');
    const userAdmin = await prisma.user.create({
      data: {
        name: `Admin User (${runTag})`,
        email: `admin_${runTag}@mhtechin.test`,
        passwordHash: passHashAdmin,
        role: Role.ADMIN,
        jobTitle: 'Platform Administrator',
        isActive: true,
      },
    });
    createdUserIds.push(userAdmin.id);
    adminUser = { id: userAdmin.id, name: userAdmin.name, email: userAdmin.email, role: userAdmin.role };
    tokenAdmin = generateAccessToken({
      sub: userAdmin.id,
      email: userAdmin.email,
      role: Role.ADMIN,
      name: userAdmin.name,
    });
  });

  afterAll(async () => {
    try {
      // 1. Delete created notifications
      if (createdNotificationIds.length > 0) {
        await prisma.notification.deleteMany({
          where: { id: { in: createdNotificationIds } },
        });
      }
      // Also delete any notifications associated with created users
      if (createdUserIds.length > 0) {
        await prisma.notification.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await prisma.refreshToken.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await prisma.user.deleteMany({
          where: { id: { in: createdUserIds } },
        });
      }
    } catch (err) {
      console.warn('Cleanup error in notification tests:', err);
    }
  });

  describe('1. Unread Count and Listing Initial State', () => {
    it('should initially have zero unread notifications for all users', async () => {
      const resA = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(resA.status).toBe(200);
      expect(resA.body.success).toBe(true);
      expect(resA.body.data.unreadCount).toBe(0);

      const resB = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenB}`);

      expect(resB.status).toBe(200);
      expect(resB.body.data.unreadCount).toBe(0);
    });
  });

  describe('2. User Isolation & "Read All" Workflow (Employee A vs Employee B)', () => {
    const employeeANotifIds: string[] = [];
    const employeeBNotifIds: string[] = [];

    beforeAll(async () => {
      // Create 5 unread notifications for Employee A
      for (let i = 1; i <= 5; i++) {
        const notif = await prisma.notification.create({
          data: {
            userId: employeeA.id,
            title: `Employee A Notification ${i}`,
            message: `Sample message content ${i} for Employee A`,
            type: 'CONTENT_SUBMITTED',
            isRead: false,
            linkUrl: '/my-content',
          },
        });
        employeeANotifIds.push(notif.id);
        createdNotificationIds.push(notif.id);
      }

      // Create 3 unread notifications for Employee B
      for (let i = 1; i <= 3; i++) {
        const notif = await prisma.notification.create({
          data: {
            userId: employeeB.id,
            title: `Employee B Notification ${i}`,
            message: `Sample message content ${i} for Employee B`,
            type: 'CONTENT_REJECTED',
            isRead: false,
            linkUrl: '/studio',
          },
        });
        employeeBNotifIds.push(notif.id);
        createdNotificationIds.push(notif.id);
      }
    });

    it('should verify initial unread counts in PostgreSQL: 5 for Employee A, 3 for Employee B', async () => {
      const countA = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(countA.status).toBe(200);
      expect(countA.body.data.unreadCount).toBe(5);

      const countB = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenB}`);

      expect(countB.status).toBe(200);
      expect(countB.body.data.unreadCount).toBe(3);
    });

    it('should allow Employee A to mark all notifications as read and return updatedCount: 5', async () => {
      const res = await request(app)
        .patch('/api/v1/notifications/read-all')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('All notifications marked as read');
      expect(res.body.data.updatedCount).toBe(5);
      expect(res.body.updatedCount).toBe(5);
    });

    it('CRITICAL ISOLATION: Employee A now has zero unread, while Employee B STILL has 3 unread', async () => {
      // Employee A unread count is 0
      const countA = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(countA.status).toBe(200);
      expect(countA.body.data.unreadCount).toBe(0);

      // Employee B unread count is still 3!
      const countB = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenB}`);

      expect(countB.status).toBe(200);
      expect(countB.body.data.unreadCount).toBe(3);

      // Verify in PostgreSQL directly
      const pgUnreadB = await prisma.notification.count({
        where: { userId: employeeB.id, isRead: false },
      });
      expect(pgUnreadB).toBe(3);
    });

    it('DATABASE INTEGRITY: Employee A 5 notification records still exist in PostgreSQL with isRead: true (No deletions)', async () => {
      const notifsA = await prisma.notification.findMany({
        where: { id: { in: employeeANotifIds } },
      });

      expect(notifsA.length).toBe(5);
      for (const n of notifsA) {
        expect(n.isRead).toBe(true);
        expect(n.userId).toBe(employeeA.id);
      }
    });

    it('IDEMPOTENCY: Repeated calls to Read All by Employee A should succeed gracefully with updatedCount: 0', async () => {
      const repeatRes = await request(app)
        .patch('/api/v1/notifications/read-all')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(repeatRes.status).toBe(200);
      expect(repeatRes.body.success).toBe(true);
      expect(repeatRes.body.data.updatedCount).toBe(0);
      expect(repeatRes.body.updatedCount).toBe(0);
    });
  });

  describe('3. Individual Notification Mark-As-Read', () => {
    let testNotifB: any;

    beforeAll(async () => {
      testNotifB = await prisma.notification.findFirst({
        where: { userId: employeeB.id, isRead: false },
      });
      expect(testNotifB).toBeDefined();
    });

    it('should reject Employee A attempting to mark Employee B notification as read (403 FORBIDDEN)', async () => {
      const res = await request(app)
        .patch(`/api/v1/notifications/${testNotifB.id}/read`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should allow Employee B to mark their own notification as read', async () => {
      const res = await request(app)
        .patch(`/api/v1/notifications/${testNotifB.id}/read`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isRead).toBe(true);

      // Verify unread count decremented to 2
      const countB = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(countB.body.data.unreadCount).toBe(2);
    });

    it('should return 404 NOT_FOUND for non-existent notification ID', async () => {
      const res = await request(app)
        .patch('/api/v1/notifications/non-existent-uuid-12345/read')
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('4. Admin and Employee Notification Separation', () => {
    beforeAll(async () => {
      // Create 2 unread notifications for Admin
      for (let i = 1; i <= 2; i++) {
        const notif = await prisma.notification.create({
          data: {
            userId: adminUser.id,
            title: `Admin Review Alert ${i}`,
            message: `Content awaiting approval ${i}`,
            type: 'CONTENT_REVIEW_REQUESTED',
            isRead: false,
            linkUrl: '/admin-review',
          },
        });
        createdNotificationIds.push(notif.id);
      }
    });

    it('should verify Admin has 2 unread notifications', async () => {
      const countAdmin = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenAdmin}`);

      expect(countAdmin.status).toBe(200);
      expect(countAdmin.body.data.unreadCount).toBe(2);
    });

    it('should allow Admin to mark all read without affecting Employee B remaining 2 notifications', async () => {
      const res = await request(app)
        .patch('/api/v1/notifications/read-all')
        .set('Authorization', `Bearer ${tokenAdmin}`);

      expect(res.status).toBe(200);
      expect(res.body.data.updatedCount).toBe(2);

      // Admin now has 0 unread
      const countAdmin = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenAdmin}`);
      expect(countAdmin.body.data.unreadCount).toBe(0);

      // Employee B still has their remaining 2 unread!
      const countB = await request(app)
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(countB.body.data.unreadCount).toBe(2);
    });
  });

  describe('5. Authentication & Security Enforcement', () => {
    it('should reject unauthenticated requests to /read-all with 401 UNAUTHORIZED', async () => {
      const res = await request(app).patch('/api/v1/notifications/read-all');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject unauthenticated requests to /:id/read with 401 UNAUTHORIZED', async () => {
      const res = await request(app).patch('/api/v1/notifications/some-id/read');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
