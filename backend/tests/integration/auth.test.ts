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
import { Role } from '@prisma/client';
import { REFRESH_COOKIE_NAME } from '../../src/config/constants';

const app = createApp();

describe('Authentication & Token Lifecycle Integration Tests', () => {
  beforeEach(async () => {
    mockPrisma.reset();
  });

  describe('POST /api/v1/auth/login', () => {
    it('should authenticate valid employee and return access token + secure refresh cookie', async () => {
      const passwordHash = await hashPassword('MHTECHIN_Secret123!');
      const user = await mockPrisma.user.create({
        data: {
          id: 'usr-employee-1',
          name: 'Alex Vance',
          email: 'alex.vance@mhtechin.com',
          passwordHash,
          role: Role.EMPLOYEE,
          jobTitle: 'Staff Solutions Architect',
          isActive: true,
        },
      });

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'alex.vance@mhtechin.com',
          password: 'MHTECHIN_Secret123!',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.id).toBe(user.id);
      expect(response.body.data.user.email).toBe('alex.vance@mhtechin.com');
      expect(response.body.data.user.role).toBe('EMPLOYEE');
      expect(response.body.data.accessToken).toBeDefined();

      // Verify Set-Cookie header for refresh token
      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toContain(REFRESH_COOKIE_NAME);
      expect(cookies[0]).toContain('HttpOnly');
    });

    it('should reject invalid password with 401 INVALID_CREDENTIALS', async () => {
      const passwordHash = await hashPassword('CorrectPassword123!');
      await mockPrisma.user.create({
        data: {
          name: 'Priya Sharma',
          email: 'priya.sharma@mhtechin.com',
          passwordHash,
          role: Role.EMPLOYEE,
        },
      });

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'priya.sharma@mhtechin.com',
          password: 'WrongPassword!',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should reject non-existent user with 401 INVALID_CREDENTIALS', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@mhtechin.com',
          password: 'AnyPassword123!',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should reject deactivated user with 403 ACCOUNT_DEACTIVATED', async () => {
      const passwordHash = await hashPassword('ValidPassword123!');
      await mockPrisma.user.create({
        data: {
          name: 'Deactivated User',
          email: 'deactivated@mhtechin.com',
          passwordHash,
          role: Role.EMPLOYEE,
          isActive: false,
        },
      });

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'deactivated@mhtechin.com',
          password: 'ValidPassword123!',
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('ACCOUNT_DEACTIVATED');
    });
  });

  describe('POST /api/v1/auth/refresh (Token Rotation)', () => {
    it('should rotate valid refresh token and issue new access & refresh tokens', async () => {
      const passwordHash = await hashPassword('Password123!');
      await mockPrisma.user.create({
        data: {
          id: 'usr-alex',
          name: 'Alex Vance',
          email: 'alex.vance@mhtechin.com',
          passwordHash,
          role: Role.EMPLOYEE,
          isActive: true,
        },
      });

      // Login first
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'alex.vance@mhtechin.com',
          password: 'Password123!',
        });

      const rawCookie = loginRes.headers['set-cookie'][0];
      const refreshToken = rawCookie.split(';')[0].split('=')[1];

      // Refresh using cookie
      const refreshRes = await request(app)
        .post('/api/v1/auth/refresh')
        .set('Cookie', [`${REFRESH_COOKIE_NAME}=${refreshToken}`]);

      expect(refreshRes.status).toBe(200);
      expect(refreshRes.body.success).toBe(true);
      expect(refreshRes.body.data.accessToken).toBeDefined();
      expect(refreshRes.body.data.user.email).toBe('alex.vance@mhtechin.com');

      // Old token should be revoked
      const oldToken = mockPrisma.refreshTokens.find((t) => t.revokedAt !== null);
      expect(oldToken).toBeDefined();
    });

    it('should detect token reuse and revoke all sessions for compromised user', async () => {
      const passwordHash = await hashPassword('Password123!');
      const user = await mockPrisma.user.create({
        data: {
          id: 'usr-compromised',
          name: 'Security Test User',
          email: 'compromised@mhtechin.com',
          passwordHash,
          role: Role.EMPLOYEE,
          isActive: true,
        },
      });

      // First login
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'compromised@mhtechin.com',
          password: 'Password123!',
        });

      const refreshToken = loginRes.headers['set-cookie'][0].split(';')[0].split('=')[1];

      // Legitimate rotation
      await request(app)
        .post('/api/v1/auth/refresh')
        .set('Cookie', [`${REFRESH_COOKIE_NAME}=${refreshToken}`]);

      // Attacker tries to reuse the old revoked token
      const attackerRes = await request(app)
        .post('/api/v1/auth/refresh')
        .set('Cookie', [`${REFRESH_COOKIE_NAME}=${refreshToken}`]);

      expect(attackerRes.status).toBe(401);
      expect(attackerRes.body.error.code).toBe('TOKEN_REUSE_DETECTED');

      // Verify all tokens for this user are now revoked
      const activeTokens = mockPrisma.refreshTokens.filter(
        (t) => t.userId === user.id && t.revokedAt === null
      );
      expect(activeTokens.length).toBe(0);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return authenticated user profile when valid bearer token is provided', async () => {
      const passwordHash = await hashPassword('Secret123!');
      await mockPrisma.user.create({
        data: {
          id: 'usr-test-me',
          name: 'Marcus Chen',
          email: 'marcus.chen@mhtechin.com',
          passwordHash,
          role: Role.EMPLOYEE,
          jobTitle: 'Cybersecurity Specialist',
          isActive: true,
        },
      });

      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'marcus.chen@mhtechin.com',
          password: 'Secret123!',
        });

      const accessToken = loginRes.body.data.accessToken;

      const meRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.data.email).toBe('marcus.chen@mhtechin.com');
      expect(meRes.body.data.name).toBe('Marcus Chen');
      expect(meRes.body.data.role).toBe('EMPLOYEE');
    });

    it('should reject requests with missing token (401 UNAUTHORIZED)', async () => {
      const response = await request(app).get('/api/v1/auth/me');
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should clear refresh cookie and revoke session token', async () => {
      const passwordHash = await hashPassword('Secret123!');
      await mockPrisma.user.create({
        data: {
          id: 'usr-logout',
          name: 'Elena Rostova',
          email: 'elena@mhtechin.com',
          passwordHash,
          role: Role.EMPLOYEE,
          isActive: true,
        },
      });

      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'elena@mhtechin.com',
          password: 'Secret123!',
        });

      const refreshToken = loginRes.headers['set-cookie'][0].split(';')[0].split('=')[1];

      const logoutRes = await request(app)
        .post('/api/v1/auth/logout')
        .set('Cookie', [`${REFRESH_COOKIE_NAME}=${refreshToken}`]);

      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.success).toBe(true);

      // Verify cookie is cleared (Max-Age=0 or expires in past)
      const clearCookie = logoutRes.headers['set-cookie'][0];
      expect(clearCookie).toContain(`${REFRESH_COOKIE_NAME}=;`);
    });
  });
});
