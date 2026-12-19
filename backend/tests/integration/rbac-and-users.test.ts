import request from 'supertest';
import { mockPrisma } from '../helpers/mockPrisma';

// Mock database module with in-memory Prisma mock
jest.mock('../../src/config/database', () => ({
  prisma: mockPrisma,
  connectDatabase: jest.fn().mockResolvedValue(undefined),
  disconnectDatabase: jest.fn().mockResolvedValue(undefined),
}));

import { createApp } from '../../src/app';
import { hashPassword } from '../../src/utils/password';
import { generateAccessToken } from '../../src/utils/token';
import { Role } from '@prisma/client';

const app = createApp();

describe('RBAC & WhatsApp-Style Admin Management Integration Tests', () => {
  let adminUser: any;
  let adminToken: string;
  let employeeUser: any;
  let employeeToken: string;

  beforeEach(async () => {
    mockPrisma.reset();

    const adminHash = await hashPassword('AdminPass123!');
    adminUser = await mockPrisma.user.create({
      data: {
        id: 'usr-admin-root',
        name: 'Chief Technology Officer',
        email: 'cto@postkaro.com',
        passwordHash: adminHash,
        role: Role.ADMIN,
        jobTitle: 'CTO',
        isActive: true,
      },
    });
    adminToken = generateAccessToken({
      sub: adminUser.id,
      email: adminUser.email,
      role: Role.ADMIN,
      name: adminUser.name,
    });

    const empHash = await hashPassword('EmpPass123!');
    employeeUser = await mockPrisma.user.create({
      data: {
        id: 'usr-emp-alex',
        name: 'Alex Vance',
        email: 'alex@postkaro.com',
        passwordHash: empHash,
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
  });

  describe('RBAC Enforcement', () => {
    it('should block EMPLOYEE from accessing Admin User Management (/users) with 403 FORBIDDEN', async () => {
      const response = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('should block unauthenticated requests with 401 UNAUTHORIZED', async () => {
      const response = await request(app).get('/api/v1/users');
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should allow ADMIN to list users with pagination metadata', async () => {
      const response = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(2);
      expect(response.body.meta.total).toBe(2);
    });
  });

  describe('WhatsApp Group-Style Admin Promotion', () => {
    it('should allow an existing ADMIN to promote an EMPLOYEE to ADMIN', async () => {
      const response = await request(app)
        .patch(`/api/v1/users/${employeeUser.id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'ADMIN' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.role).toBe('ADMIN');

      // Verify database reflects new role
      const updatedInDb = mockPrisma.users.find((u) => u.id === employeeUser.id);
      expect(updatedInDb.role).toBe(Role.ADMIN);

      // Verify audit log entry was created
      const auditLog = mockPrisma.activityLogs.find(
        (log) => log.targetId === employeeUser.id && log.action === 'ROLE_PROMOTED'
      );
      expect(auditLog).toBeDefined();
      expect(auditLog.actorId).toBe(adminUser.id);
    });

    it('should reject employee attempting to promote themselves (403 FORBIDDEN)', async () => {
      const response = await request(app)
        .patch(`/api/v1/users/${employeeUser.id}/role`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({ role: 'ADMIN' });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');

      // Verify employee was NOT promoted
      const inDb = mockPrisma.users.find((u) => u.id === employeeUser.id);
      expect(inDb.role).toBe(Role.EMPLOYEE);
    });
  });

  describe('Admin Demotion & Safeguards', () => {
    it('should allow demoting an admin when other active admins exist', async () => {
      // Create a second admin first
      const secondAdmin = await mockPrisma.user.create({
        data: {
          id: 'usr-admin-2',
          name: 'Sarah Connor',
          email: 'sarah@postkaro.com',
          passwordHash: 'hash',
          role: Role.ADMIN,
          isActive: true,
        },
      });

      // Demote second admin
      const response = await request(app)
        .patch(`/api/v1/users/${secondAdmin.id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'EMPLOYEE' });

      expect(response.status).toBe(200);
      expect(response.body.data.role).toBe('EMPLOYEE');

      const updated = mockPrisma.users.find((u) => u.id === secondAdmin.id);
      expect(updated.role).toBe(Role.EMPLOYEE);
    });

    it('CRITICAL SAFEGUARD: should REJECT demoting the last remaining active Admin (400 CANNOT_DEMOTE_LAST_ADMIN)', async () => {
      // adminUser is the ONLY admin in mockPrisma right now!
      const response = await request(app)
        .patch(`/api/v1/users/${adminUser.id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'EMPLOYEE' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CANNOT_DEMOTE_LAST_ADMIN');

      // Verify role was NOT changed
      const inDb = mockPrisma.users.find((u) => u.id === adminUser.id);
      expect(inDb.role).toBe(Role.ADMIN);
    });

    it('CRITICAL SAFEGUARD: should REJECT deactivating the last remaining active Admin (400 CANNOT_DEACTIVATE_LAST_ADMIN)', async () => {
      const response = await request(app)
        .patch(`/api/v1/users/${adminUser.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CANNOT_DEACTIVATE_LAST_ADMIN');

      // Verify status was NOT changed
      const inDb = mockPrisma.users.find((u) => u.id === adminUser.id);
      expect(inDb.isActive).toBe(true);
    });

    it('should allow deactivating a regular employee', async () => {
      const response = await request(app)
        .patch(`/api/v1/users/${employeeUser.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false });

      expect(response.status).toBe(200);
      expect(response.body.data.isActive).toBe(false);

      const inDb = mockPrisma.users.find((u) => u.id === employeeUser.id);
      expect(inDb.isActive).toBe(false);
    });
  });
});
