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
import { Role, PlatformType, ContentStatus } from '@prisma/client';

const app = createApp();

describe('Content Management Module Integration Tests', () => {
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

    otherEmployeeUser = await mockPrisma.user.create({
      data: {
        id: 'usr-employee-priya',
        name: 'Priya Sharma',
        email: 'priya@postkaro.com',
        role: Role.EMPLOYEE,
        jobTitle: 'Lead AI Engineer',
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
        id: 'usr-admin-cto',
        name: 'Chief Technology Officer',
        email: 'cto@postkaro.com',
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
  });

  describe('POST /api/v1/content (Create Draft)', () => {
    it('should allow employee to create a draft with multiple platforms and platform-specific content', async () => {
      const payload = {
        title: 'Architecting Scalable Microservices with Node.js & Kubernetes',
        brief: 'Deep dive into Kubernetes container orchestration for enterprise workloads.',
        platforms: ['LINKEDIN', 'INSTAGRAM', 'YOUTUBE'],
        platformData: {
          LINKEDIN: {
            caption: 'Scaling distributed enterprise workloads requires deep insight into container orchestration.',
            hashtags: '#PostKaro #Kubernetes #DevOps',
          },
          INSTAGRAM: {
            caption: 'Behind the scenes at PostKaro labs optimizing cluster latency!',
            hashtags: '#DevLife #Engineering',
          },
          YOUTUBE: {
            caption: 'Building Resilient Microservices with Kubernetes [Walkthrough]',
            description: '0:00 - Introduction\n04:30 - Cluster Deployment',
            hashtags: '#Kubernetes #TechWalkthrough',
          },
        },
      };

      const response = await request(app)
        .post('/api/v1/content')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(payload.title);
      expect(response.body.data.status).toBe('draft');
      expect(response.body.data.platforms).toEqual(expect.arrayContaining(['linkedin', 'instagram', 'youtube']));

      // Verify platform-specific copy is preserved independently
      expect(response.body.data.platformData.linkedin.caption).toContain('Scaling distributed enterprise workloads');
      expect(response.body.data.platformData.instagram.caption).toContain('Behind the scenes at PostKaro labs');
      expect(response.body.data.platformData.youtube.description).toContain('0:00 - Introduction');

      // Verify author is Alex
      expect(response.body.data.author.id).toBe(employeeUser.id);
    });

    it('should reject unauthenticated content creation with 401 UNAUTHORIZED', async () => {
      const response = await request(app)
        .post('/api/v1/content')
        .send({
          title: 'Unauthenticated Post',
          platforms: ['LINKEDIN'],
        });

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should reject invalid platform enum values with 422 VALIDATION_ERROR', async () => {
      const response = await request(app)
        .post('/api/v1/content')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          title: 'Valid Title Here',
          platforms: ['INVALID_PLATFORM_NAME'],
        });

      expect(response.status).toBe(422);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation without selecting at least one platform with 422', async () => {
      const response = await request(app)
        .post('/api/v1/content')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          title: 'Valid Title Here',
          platforms: [],
        });

      expect(response.status).toBe(422);
    });
  });

  describe('GET /api/v1/content (List Content & Ownership Filtering)', () => {
    beforeEach(async () => {
      // Alex created 2 items
      const item1 = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-alex-1',
          title: 'Microservices with Kubernetes',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });
      await mockPrisma.platformContent.create({
        data: { contentItemId: item1.id, platform: PlatformType.LINKEDIN, caption: 'K8s post' },
      });

      const item2 = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-alex-2',
          title: 'Zero Trust Security Architecture',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });
      await mockPrisma.platformContent.create({
        data: { contentItemId: item2.id, platform: PlatformType.FACEBOOK, caption: 'Security post' },
      });

      // Priya created 1 item
      const item3 = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-priya-1',
          title: 'Autonomous AI Agents',
          status: ContentStatus.DRAFT,
          authorId: otherEmployeeUser.id,
        },
      });
      await mockPrisma.platformContent.create({
        data: { contentItemId: item3.id, platform: PlatformType.YOUTUBE, caption: 'AI Agents' },
      });
    });

    it('should return ONLY own drafts when requested by an employee', async () => {
      const response = await request(app)
        .get('/api/v1/content')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(2);

      // Verify none of Priya's items are returned
      const titles = response.body.data.map((i: any) => i.title);
      expect(titles).toContain('Microservices with Kubernetes');
      expect(titles).toContain('Zero Trust Security Architecture');
      expect(titles).not.toContain('Autonomous AI Agents');
    });

    it('should allow ADMIN to view company-wide content across all authors', async () => {
      const response = await request(app)
        .get('/api/v1/content')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(3);
    });

    it('should support platform filter query parameter', async () => {
      const response = await request(app)
        .get('/api/v1/content?platform=LINKEDIN')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].title).toBe('Microservices with Kubernetes');
    });
  });

  describe('GET /api/v1/content/:id', () => {
    it('should allow employee to retrieve their own content item details', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-alex-detail',
          title: 'Core Web Vitals Guide',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });

      const response = await request(app)
        .get(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe('Core Web Vitals Guide');
    });

    it('CRITICAL: should FORBID employee from accessing another employee private draft (403 FORBIDDEN)', async () => {
      const privateItem = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-priya-private',
          title: 'Confidential AI Strategy Draft',
          status: ContentStatus.DRAFT,
          authorId: otherEmployeeUser.id,
        },
      });

      // Alex attempts to read Priya's private draft
      const response = await request(app)
        .get(`/api/v1/content/${privateItem.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('PATCH /api/v1/content/:id (Update Draft)', () => {
    it('should allow author to update their own draft fields', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-update-test',
          title: 'Initial Title',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });
      await mockPrisma.platformContent.create({
        data: { contentItemId: item.id, platform: PlatformType.LINKEDIN, caption: 'Old caption' },
      });

      const response = await request(app)
        .patch(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          title: 'Updated Engineering Title',
          platforms: ['LINKEDIN'],
          platformData: {
            LINKEDIN: { caption: 'Updated brand new caption' },
          },
        });

      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe('Updated Engineering Title');
    });

    it('should FORBID employee from updating another employee draft (403 FORBIDDEN)', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-priya-immutable-by-alex',
          title: 'Priya Original Title',
          status: ContentStatus.DRAFT,
          authorId: otherEmployeeUser.id,
        },
      });

      const response = await request(app)
        .patch(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          title: 'Hacked Title',
        });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('CRITICAL: should PREVENT employee from setting status directly to APPROVED or PUBLISHED', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-bypass-attempt',
          title: 'Draft trying to self-approve',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });

      const response = await request(app)
        .patch(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          status: 'APPROVED',
        });

      // Zod validation or service should reject self-approvals
      expect([400, 403, 422]).toContain(response.status);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/content/:id', () => {
    it('should allow author to delete their own draft', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-delete-test',
          title: 'Draft to delete',
          status: ContentStatus.DRAFT,
          authorId: employeeUser.id,
        },
      });

      const response = await request(app)
        .delete(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify soft delete preserves DB record with deletedAt timestamp
      const inDb = mockPrisma.contentItems.find((c) => c.id === item.id);
      expect(inDb).toBeDefined();
      expect(inDb.deletedAt).toBeDefined();

      // Verify item is excluded from normal retrieval queries
      const getResponse = await request(app)
        .get(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);
      expect(getResponse.status).toBe(404);
    });

    it('should FORBID employee from deleting another employee content (403 FORBIDDEN)', async () => {
      const item = await mockPrisma.contentItem.create({
        data: {
          id: 'cnt-priya-protected',
          title: 'Priya Protected Content',
          status: ContentStatus.DRAFT,
          authorId: otherEmployeeUser.id,
        },
      });

      const response = await request(app)
        .delete(`/api/v1/content/${item.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });
});
