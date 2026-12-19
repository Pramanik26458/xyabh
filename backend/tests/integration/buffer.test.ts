import request from 'supertest';
import axios from 'axios';
import { mockPrisma } from '../helpers/mockPrisma';

// Mock database module
jest.mock('../../src/config/database', () => ({
  prisma: mockPrisma,
  connectDatabase: jest.fn().mockResolvedValue(undefined),
  disconnectDatabase: jest.fn().mockResolvedValue(undefined),
}));

import { createApp } from '../../src/app';
import { BufferClient, bufferClient } from '../../src/modules/publishing/buffer/buffer.client';
import { generateAccessToken } from '../../src/utils/token';
import { Role, PlatformType } from '@prisma/client';
import { AppError } from '../../src/utils/response';

const app = createApp();

describe('Buffer Integration & Connection Verification Tests', () => {
  let employeeUser: any;
  let employeeToken: string;
  let adminUser: any;
  let adminToken: string;

  beforeEach(async () => {
    mockPrisma.reset();

    employeeUser = await mockPrisma.user.create({
      data: {
        id: 'usr-employee-test',
        name: 'Alex Vance',
        email: 'alex@postkaro.com',
        role: Role.EMPLOYEE,
        jobTitle: 'Content Specialist',
        isActive: true,
      },
    });

    employeeToken = generateAccessToken({
      sub: employeeUser.id,
      email: employeeUser.email,
      role: Role.EMPLOYEE,
      name: employeeUser.name,
    });

    adminUser = await mockPrisma.user.create({
      data: {
        id: 'usr-admin-test',
        name: 'Sarah Connor',
        email: 'sarah.admin@postkaro.com',
        role: Role.ADMIN,
        jobTitle: 'Platform Director',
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

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('1. BufferClient Service Mapping & Identification', () => {
    it('should correctly map Buffer service identifiers to system PlatformType enums', () => {
      const client = new BufferClient();

      expect(client.mapServiceToPlatform('facebook')).toBe(PlatformType.FACEBOOK);
      expect(client.mapServiceToPlatform('FACEBOOK')).toBe(PlatformType.FACEBOOK);
      expect(client.mapServiceToPlatform('instagram')).toBe(PlatformType.INSTAGRAM);
      expect(client.mapServiceToPlatform('linkedin')).toBe(PlatformType.LINKEDIN);
      expect(client.mapServiceToPlatform('youtube')).toBe(PlatformType.YOUTUBE);

      // Other social platforms not directly configured as core target platforms return null
      expect(client.mapServiceToPlatform('twitter')).toBeNull();
      expect(client.mapServiceToPlatform('threads')).toBeNull();
      expect(client.mapServiceToPlatform('pinterest')).toBeNull();
      expect(client.mapServiceToPlatform('tiktok')).toBeNull();
    });
  });

  describe('2. Credential Validation & Error Handling', () => {
    it('should throw 500 BUFFER_CREDENTIALS_MISSING when API key is empty or undefined', async () => {
      const clientWithoutKey = new BufferClient({ apiKey: '' });

      let caughtErr: any;
      try {
        await clientWithoutKey.verifyConnection();
      } catch (err: any) {
        caughtErr = err;
      }

      expect(caughtErr).toBeInstanceOf(AppError);
      expect(caughtErr.statusCode).toBe(500);
      expect(caughtErr.code).toBe('BUFFER_CREDENTIALS_MISSING');
      expect(caughtErr.message).toContain('Buffer API credentials missing');
    });

    it('should throw 401 BUFFER_AUTHENTICATION_FAILED when Buffer returns HTTP 401', async () => {
      const client = new BufferClient({ apiKey: 'invalid_test_key_123' });

      jest.spyOn((client as any).axiosInstance, 'post').mockRejectedValueOnce({
        response: {
          status: 401,
          data: { message: 'Unauthorized: Invalid token' },
        },
      });

      let caughtErr: any;
      try {
        await client.verifyConnection();
      } catch (err: any) {
        caughtErr = err;
      }

      expect(caughtErr).toBeInstanceOf(AppError);
      expect(caughtErr.statusCode).toBe(401);
      expect(caughtErr.code).toBe('BUFFER_AUTHENTICATION_FAILED');
      expect(caughtErr.message).toContain('authentication failed');
    });

    it('should throw 401 BUFFER_AUTHENTICATION_FAILED when Buffer GraphQL returns UNAUTHENTICATED error', async () => {
      const client = new BufferClient({ apiKey: 'expired_key' });

      jest.spyOn((client as any).axiosInstance, 'post').mockResolvedValueOnce({
        data: {
          errors: [
            {
              message: 'Invalid or expired API token',
              extensions: { code: 'UNAUTHENTICATED' },
            },
          ],
        },
      });

      let caughtErr: any;
      try {
        await client.verifyConnection();
      } catch (err: any) {
        caughtErr = err;
      }

      expect(caughtErr).toBeInstanceOf(AppError);
      expect(caughtErr.statusCode).toBe(401);
      expect(caughtErr.code).toBe('BUFFER_AUTHENTICATION_FAILED');
    });

    it('should throw 504 BUFFER_TIMEOUT when request to Buffer API times out', async () => {
      const client = new BufferClient({ apiKey: 'valid_test_key', timeoutMs: 1000 });

      jest.spyOn((client as any).axiosInstance, 'post').mockRejectedValueOnce({
        code: 'ECONNABORTED',
        message: 'timeout of 1000ms exceeded',
      });

      let caughtErr: any;
      try {
        await client.verifyConnection();
      } catch (err: any) {
        caughtErr = err;
      }

      expect(caughtErr).toBeInstanceOf(AppError);
      expect(caughtErr.statusCode).toBe(504);
      expect(caughtErr.code).toBe('BUFFER_TIMEOUT');
      expect(caughtErr.message).toContain('timed out');
    });

    it('should throw 502 BUFFER_GRAPHQL_ERROR on unexpected GraphQL errors', async () => {
      const client = new BufferClient({ apiKey: 'valid_test_key' });

      jest.spyOn((client as any).axiosInstance, 'post').mockResolvedValueOnce({
        data: {
          errors: [
            {
              message: 'Buffer API rate limit reached. Try again in 60 seconds.',
              extensions: { code: 'RATE_LIMIT_EXCEEDED' },
            },
          ],
        },
      });

      let caughtErr: any;
      try {
        await client.verifyConnection();
      } catch (err: any) {
        caughtErr = err;
      }

      expect(caughtErr).toBeInstanceOf(AppError);
      expect(caughtErr.statusCode).toBe(502);
      expect(caughtErr.code).toBe('BUFFER_GRAPHQL_ERROR');
      expect(caughtErr.message).toContain('rate limit reached');
    });
  });

  describe('3. Successful Connection & Platform Mapping', () => {
    it('should return sanitized verification result with connected and missing platforms', async () => {
      const client = new BufferClient({ apiKey: 'test_token_valid' });

      // Mock Account query response
      jest.spyOn(client, 'getAccount').mockResolvedValueOnce({
        id: 'acc-123456',
        email: 'company.social@postkaro.com',
        organizations: [
          {
            id: 'org-postkaro-1',
            name: 'PostKaro Media Organization',
            ownerEmail: 'company.social@postkaro.com',
          },
        ],
      });

      // Mock Channels query response (Facebook and Instagram connected; LinkedIn and YouTube missing)
      jest.spyOn(client, 'getChannels').mockResolvedValueOnce([
        {
          id: 'chan-fb-1',
          name: 'PostKaro Official',
          displayName: 'PostKaro Official Facebook',
          service: 'facebook',
          avatar: 'https://cdn.buffer.com/fb_avatar.png',
          isDisconnected: false,
        },
        {
          id: 'chan-ig-1',
          name: '_postkaro_',
          displayName: 'PostKaro Instagram',
          service: 'instagram',
          avatar: 'https://cdn.buffer.com/ig_avatar.png',
          isDisconnected: false,
        },
      ]);

      const result = await client.verifyConnection('org-postkaro-1');

      expect(result.connected).toBe(true);
      expect(result.authenticated).toBe(true);
      expect(result.account.id).toBe('acc-123456');
      expect(result.account.email).toBe('company.social@postkaro.com');
      expect(result.organization.id).toBe('org-postkaro-1');
      expect(result.organization.name).toBe('PostKaro Media Organization');

      // Check mapped channels
      expect(result.channels.length).toBe(2);
      expect(result.channels[0].service).toBe('facebook');
      expect(result.channels[0].targetPlatform).toBe(PlatformType.FACEBOOK);
      expect(result.channels[0].isConnected).toBe(true);
      expect(result.channels[1].service).toBe('instagram');
      expect(result.channels[1].targetPlatform).toBe(PlatformType.INSTAGRAM);
      expect(result.channels[1].isConnected).toBe(true);

      // Check platform coverage
      expect(result.platformCoverage.connectedPlatforms).toContain(PlatformType.FACEBOOK);
      expect(result.platformCoverage.connectedPlatforms).toContain(PlatformType.INSTAGRAM);
      expect(result.platformCoverage.missingPlatforms).toContain(PlatformType.LINKEDIN);
      expect(result.platformCoverage.missingPlatforms).toContain(PlatformType.YOUTUBE);
      expect(result.platformCoverage.coveragePercentage).toBe('50%');

      // Crucial: Ensure NO secrets or API tokens exist in the result object
      const serialized = JSON.stringify(result);
      expect(serialized).not.toContain('test_token_valid');
      expect((result as any).apiKey).toBeUndefined();
    });

    it('should accurately report 0% coverage when an organization has zero connected channels', async () => {
      const client = new BufferClient({ apiKey: 'test_token_valid' });

      jest.spyOn(client, 'getAccount').mockResolvedValueOnce({
        id: 'acc-empty',
        email: 'empty@postkaro.com',
        organizations: [{ id: 'org-empty', name: 'Empty Workspace' }],
      });

      jest.spyOn(client, 'getChannels').mockResolvedValueOnce([]);

      const result = await client.verifyConnection('org-empty');

      expect(result.connected).toBe(true);
      expect(result.channels.length).toBe(0);
      expect(result.platformCoverage.connectedPlatforms.length).toBe(0);
      expect(result.platformCoverage.missingPlatforms.length).toBe(4);
      expect(result.platformCoverage.coveragePercentage).toBe('0%');
    });

    it('should include required Instagram metadata (type: post, shouldShareToFeed: false) in createPost', async () => {
      const client = new BufferClient({ apiKey: 'test_token_valid' });

      const postSpy = jest.spyOn((client as any).axiosInstance, 'post').mockResolvedValueOnce({
        data: {
          data: {
            createPost: {
              post: {
                id: 'buf-post-ig-1',
                text: 'Instagram post content',
                status: 'buffer',
              },
            },
          },
        },
      });

      const res = await client.createPost({
        channelId: 'chan-ig-123',
        text: 'Instagram post content',
        service: 'instagram',
        platform: PlatformType.INSTAGRAM,
      });

      expect(res.id).toBe('buf-post-ig-1');
      expect(postSpy).toHaveBeenCalledTimes(1);
      const postBody = postSpy.mock.calls[0][1] as any;
      expect(postBody.variables.input.metadata).toBeDefined();
      expect(postBody.variables.input.metadata.instagram).toEqual({
        type: 'post',
        shouldShareToFeed: false,
      });
    });

    it('should include required Facebook metadata (type: post) in createPost', async () => {
      const client = new BufferClient({ apiKey: 'test_token_valid' });

      const postSpy = jest.spyOn((client as any).axiosInstance, 'post').mockResolvedValueOnce({
        data: {
          data: {
            createPost: {
              post: {
                id: 'buf-post-fb-1',
                text: 'Facebook post content',
                status: 'buffer',
              },
            },
          },
        },
      });

      const res = await client.createPost({
        channelId: 'chan-fb-123',
        text: 'Facebook post content',
        service: 'facebook',
        platform: PlatformType.FACEBOOK,
      });

      expect(res.id).toBe('buf-post-fb-1');
      expect(postSpy).toHaveBeenCalledTimes(1);
      const postBody = postSpy.mock.calls[0][1] as any;
      expect(postBody.variables.input.metadata).toBeDefined();
      expect(postBody.variables.input.metadata.facebook).toEqual({
        type: 'post',
      });
    });
  });

  describe('4. REST API Endpoint & RBAC Authorization (/api/v1/publishing/buffer/verify)', () => {
    it('should reject unauthenticated requests with 401 UNAUTHORIZED', async () => {
      const res = await request(app).get('/api/v1/publishing/buffer/verify');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should reject EMPLOYEE access with 403 FORBIDDEN (ADMIN only endpoint)', async () => {
      const res = await request(app)
        .get('/api/v1/publishing/buffer/verify')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('should allow ADMIN to verify Buffer connection and return sanitized payload', async () => {
      // Mock bufferClient.verifyConnection for the route integration test
      jest.spyOn(bufferClient, 'verifyConnection').mockResolvedValueOnce({
        connected: true,
        authenticated: true,
        account: {
          id: 'acc-admin-mock',
          email: 'admin@postkaro.com',
        },
        organization: {
          id: 'org-admin-mock',
          name: 'PostKaro Production',
          ownerEmail: 'admin@postkaro.com',
        },
        channels: [
          {
            channelId: 'chan-1',
            name: 'MACE TECH IN',
            displayName: 'MACE TECH IN',
            service: 'facebook',
            targetPlatform: PlatformType.FACEBOOK,
            isConnected: true,
          },
          {
            channelId: 'chan-2',
            name: '_m_a_ce_',
            displayName: '_m_a_ce_',
            service: 'instagram',
            targetPlatform: PlatformType.INSTAGRAM,
            isConnected: true,
          },
        ],
        platformCoverage: {
          connectedPlatforms: [PlatformType.FACEBOOK, PlatformType.INSTAGRAM],
          missingPlatforms: [PlatformType.LINKEDIN, PlatformType.YOUTUBE],
          totalExpectedPlatforms: 4,
          coveragePercentage: '50%',
        },
        verifiedAt: new Date().toISOString(),
      });

      const res = await request(app)
        .get('/api/v1/publishing/buffer/verify')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.connected).toBe(true);
      expect(res.body.data.account.id).toBe('acc-admin-mock');
      expect(res.body.data.organization.name).toBe('PostKaro Production');
      expect(res.body.data.channels.length).toBe(2);
      expect(res.body.data.platformCoverage.connectedPlatforms).toContain('FACEBOOK');
      expect(res.body.data.platformCoverage.connectedPlatforms).toContain('INSTAGRAM');

      // Also verify alias /api/v1/buffer/verify route works identically
      jest.spyOn(bufferClient, 'verifyConnection').mockResolvedValueOnce({
        connected: true,
        authenticated: true,
        account: { id: 'acc-alias', email: 'alias@postkaro.com' },
        organization: { id: 'org-alias', name: 'Alias Org' },
        channels: [],
        platformCoverage: {
          connectedPlatforms: [],
          missingPlatforms: [
            PlatformType.LINKEDIN,
            PlatformType.INSTAGRAM,
            PlatformType.FACEBOOK,
            PlatformType.YOUTUBE,
          ],
          totalExpectedPlatforms: 4,
          coveragePercentage: '0%',
        },
        verifiedAt: new Date().toISOString(),
      });

      const aliasRes = await request(app)
        .get('/api/v1/buffer/verify')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(aliasRes.status).toBe(200);
      expect(aliasRes.body.data.connected).toBe(true);
    });

    it('should allow ADMIN to query channels via /api/v1/publishing/buffer/channels', async () => {
      jest.spyOn(bufferClient, 'getChannels').mockResolvedValueOnce([
        {
          id: 'chan-fb',
          name: 'FB Page',
          displayName: 'FB Page',
          service: 'facebook',
          isDisconnected: false,
        },
      ]);

      const res = await request(app)
        .get('/api/v1/publishing/buffer/channels')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].id).toBe('chan-fb');
    });
  });

  describe('5. Real Buffer API Live Connection Verification (Live Environment)', () => {
    it('should verify connection against real Buffer API when BUFFER_API_KEY is configured', async () => {
      // If no real API key is present in environment, skip live test
      if (!process.env.BUFFER_API_KEY) {
        console.warn('Skipping live Buffer test: BUFFER_API_KEY not configured.');
        return;
      }

      const realClient = new BufferClient();
      const result = await realClient.verifyConnection();

      expect(result.connected).toBe(true);
      expect(result.authenticated).toBe(true);
      expect(result.account.id).toBeDefined();
      expect(result.account.email).toContain('@');
      expect(result.organization.id).toBeDefined();

      // Verify discovered channels from real Buffer account
      expect(result.channels.length).toBeGreaterThan(0);
      const services = result.channels.map((c) => c.service);
      expect(services).toContain('facebook');
      expect(services).toContain('instagram');

      // Check connected platforms
      expect(result.platformCoverage.connectedPlatforms).toContain(PlatformType.FACEBOOK);
      expect(result.platformCoverage.connectedPlatforms).toContain(PlatformType.INSTAGRAM);

      // Verify missing platforms (LinkedIn and YouTube are not connected to this Buffer org)
      expect(result.platformCoverage.missingPlatforms).toContain(PlatformType.LINKEDIN);
      expect(result.platformCoverage.missingPlatforms).toContain(PlatformType.YOUTUBE);

      // Ensure no credentials leaked
      const serialized = JSON.stringify(result);
      expect(serialized).not.toContain(process.env.BUFFER_API_KEY);
    });
  });
});
