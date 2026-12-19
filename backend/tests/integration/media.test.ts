import request from 'supertest';
import { mockPrisma } from '../helpers/mockPrisma';

// Mock database module
jest.mock('../../src/config/database', () => ({
  prisma: mockPrisma,
  connectDatabase: jest.fn().mockResolvedValue(undefined),
  disconnectDatabase: jest.fn().mockResolvedValue(undefined),
}));

// Mock Cloudinary upload & delete functions
const mockUploadBuffer = jest.fn();
const mockDeleteAsset = jest.fn();

jest.mock('../../src/config/cloudinary', () => ({
  uploadBufferToCloudinary: (...args: any[]) => mockUploadBuffer(...args),
  deleteAssetFromCloudinary: (...args: any[]) => mockDeleteAsset(...args),
  cloudinary: {
    uploader: {
      upload_stream: jest.fn(),
      destroy: jest.fn(),
    },
  },
}));

import { createApp } from '../../src/app';
import { generateAccessToken } from '../../src/utils/token';
import { Role, MediaType } from '@prisma/client';

const app = createApp();

describe('Media Management Module Integration Tests', () => {
  let employeeUser: any;
  let employeeToken: string;
  let otherEmployeeUser: any;
  let otherEmployeeToken: string;
  let adminUser: any;
  let adminToken: string;

  beforeEach(async () => {
    mockPrisma.reset();
    mockUploadBuffer.mockReset();
    mockDeleteAsset.mockReset();

    employeeUser = await mockPrisma.user.create({
      data: {
        id: 'usr-employee-alex',
        name: 'Alex Vance',
        email: 'alex@postkaro.com',
        role: Role.EMPLOYEE,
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

  describe('POST /api/v1/media/upload', () => {
    it('should successfully upload an image and persist metadata in database', async () => {
      mockUploadBuffer.mockResolvedValueOnce({
        url: 'http://res.cloudinary.com/postkaro/image/upload/v123/k8s.png',
        secure_url: 'https://res.cloudinary.com/postkaro/image/upload/v123/k8s.png',
        public_id: 'postkaro_cms/content/k8s_abc123',
        format: 'png',
        bytes: 1048576,
        width: 1920,
        height: 1080,
      });

      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${employeeToken}`)
        .attach('file', Buffer.from('fake image content png'), 'k8s-diagram.png');

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('k8s-diagram.png');
      expect(response.body.data.type).toBe('image');
      expect(response.body.data.secureUrl).toBe('https://res.cloudinary.com/postkaro/image/upload/v123/k8s.png');
      expect(response.body.data.cloudinaryPublicId).toBe('postkaro_cms/content/k8s_abc123');

      // Verify database record
      const inDb = mockPrisma.mediaAssets.find((m) => m.id === response.body.data.id);
      expect(inDb).toBeDefined();
      expect(inDb.uploadedById).toBe(employeeUser.id);
    });

    it('should reject unauthenticated upload requests with 401 UNAUTHORIZED', async () => {
      const response = await request(app)
        .post('/api/v1/media/upload')
        .attach('file', Buffer.from('test content'), 'test.png');

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should reject request without attached file with 400 FILE_REQUIRED', async () => {
      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('FILE_REQUIRED');
    });

    it('should reject unsupported MIME types with 400 UNSUPPORTED_MEDIA_TYPE', async () => {
      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${employeeToken}`)
        .attach('file', Buffer.from('executable binary code'), 'malware.exe');

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
    });

    it('should handle Cloudinary upload failures gracefully with 502 error', async () => {
      mockUploadBuffer.mockRejectedValueOnce(new Error('Cloudinary timeout'));

      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${employeeToken}`)
        .attach('file', Buffer.from('fake image'), 'diagram.jpg');

      expect(response.status).toBe(502);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CLOUDINARY_UPLOAD_ERROR');
    });
  });

  describe('GET /api/v1/media', () => {
    it('should list only own uploaded media for an employee', async () => {
      // Alex uploaded 2 assets
      await mockPrisma.mediaAsset.create({
        data: {
          originalFilename: 'alex-diagram.png',
          mediaType: MediaType.IMAGE,
          url: 'https://url/1',
          secureUrl: 'https://url/1',
          cloudinaryPublicId: 'pub-alex-1',
          bytes: 500000,
          sizeFormatted: '0.5 MB',
          uploadedById: employeeUser.id,
        },
      });

      // Priya uploaded 1 asset
      await mockPrisma.mediaAsset.create({
        data: {
          originalFilename: 'priya-screenshot.png',
          mediaType: MediaType.IMAGE,
          url: 'https://url/2',
          secureUrl: 'https://url/2',
          cloudinaryPublicId: 'pub-priya-1',
          bytes: 400000,
          sizeFormatted: '0.4 MB',
          uploadedById: otherEmployeeUser.id,
        },
      });

      // Alex lists media
      const response = await request(app)
        .get('/api/v1/media')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].originalFilename).toBe('alex-diagram.png');
    });

    it('should allow ADMIN to view all company-wide media assets', async () => {
      await mockPrisma.mediaAsset.create({
        data: {
          originalFilename: 'asset-1.png',
          mediaType: MediaType.IMAGE,
          url: 'https://url/1',
          secureUrl: 'https://url/1',
          cloudinaryPublicId: 'pub-1',
          bytes: 100000,
          sizeFormatted: '0.1 MB',
          uploadedById: employeeUser.id,
        },
      });
      await mockPrisma.mediaAsset.create({
        data: {
          originalFilename: 'asset-2.png',
          mediaType: MediaType.IMAGE,
          url: 'https://url/2',
          secureUrl: 'https://url/2',
          cloudinaryPublicId: 'pub-2',
          bytes: 100000,
          sizeFormatted: '0.1 MB',
          uploadedById: otherEmployeeUser.id,
        },
      });

      const response = await request(app)
        .get('/api/v1/media')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(2);
    });
  });

  describe('DELETE /api/v1/media/:id', () => {
    it('should allow employee to delete their own media asset and trigger Cloudinary deletion', async () => {
      mockDeleteAsset.mockResolvedValueOnce({ result: 'ok' });

      const asset = await mockPrisma.mediaAsset.create({
        data: {
          id: 'med-alex-delete',
          originalFilename: 'delete-me.png',
          mediaType: MediaType.IMAGE,
          url: 'https://url/del',
          secureUrl: 'https://url/del',
          cloudinaryPublicId: 'pub-del-123',
          bytes: 100000,
          sizeFormatted: '0.1 MB',
          uploadedById: employeeUser.id,
        },
      });

      const response = await request(app)
        .delete(`/api/v1/media/${asset.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify Cloudinary delete was called with public ID
      expect(mockDeleteAsset).toHaveBeenCalledWith('pub-del-123', 'image');

      // Verify deleted from database
      const inDb = mockPrisma.mediaAssets.find((m) => m.id === asset.id);
      expect(inDb).toBeUndefined();
    });

    it('should forbid employee from deleting another employee media asset (403 FORBIDDEN)', async () => {
      const asset = await mockPrisma.mediaAsset.create({
        data: {
          id: 'med-priya-private',
          originalFilename: 'priya-diagram.png',
          mediaType: MediaType.IMAGE,
          url: 'https://url/p',
          secureUrl: 'https://url/p',
          cloudinaryPublicId: 'pub-priya-secure',
          bytes: 100000,
          sizeFormatted: '0.1 MB',
          uploadedById: otherEmployeeUser.id,
        },
      });

      // Alex attempts to delete Priya's asset
      const response = await request(app)
        .delete(`/api/v1/media/${asset.id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
      expect(mockDeleteAsset).not.toHaveBeenCalled();
    });
  });
});
