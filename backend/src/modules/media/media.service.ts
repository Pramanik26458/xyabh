import { prisma } from '../../config/database';
import { uploadBufferToCloudinary, deleteAssetFromCloudinary } from '../../config/cloudinary';
import { MediaType, ActivityAction, Role } from '@prisma/client';
import { AppError } from '../../utils/response';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MAX_IMAGE_FILE_SIZE,
  MAX_VIDEO_FILE_SIZE,
} from './media.schema';
import path from 'path';

export interface UploadedFileDto {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export class MediaService {
  /**
   * Validate, stream to Cloudinary, and persist metadata in PostgreSQL
   */
  async uploadMedia(file: UploadedFileDto, user: { id: string; role: Role }) {
    if (!file || !file.buffer || file.size === 0) {
      throw new AppError('No file uploaded or file is empty.', 400, 'NO_FILE_UPLOADED');
    }

    // MIME type validation
    const isImage = ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype);
    const isVideo = ALLOWED_VIDEO_MIME_TYPES.includes(file.mimetype);

    if (!isImage && !isVideo) {
      throw new AppError(
        `Unsupported media format (${file.mimetype}). Allowed types: JPEG, PNG, WebP, GIF, MP4, MOV, WebM.`,
        400,
        'UNSUPPORTED_MEDIA_TYPE'
      );
    }

    // File size validation
    const maxSize = isVideo ? MAX_VIDEO_FILE_SIZE : MAX_IMAGE_FILE_SIZE;
    if (file.size > maxSize) {
      const limitStr = isVideo ? '100MB' : '15MB';
      throw new AppError(
        `File size exceeds the allowed limit of ${limitStr} (Current: ${(file.size / (1024 * 1024)).toFixed(1)}MB).`,
        400,
        'FILE_TOO_LARGE'
      );
    }

    const resourceType: MediaType = isVideo ? MediaType.VIDEO : MediaType.IMAGE;

    // 1. Upload to Cloudinary CDN
    let cloudinaryResult;
    try {
      cloudinaryResult = await uploadBufferToCloudinary(file.buffer, {
        resource_type: isVideo ? 'video' : 'image',
        folder: 'mhtechin_cms/content',
      });
    } catch (err: any) {
      if (err instanceof AppError) throw err;
      throw new AppError(
        `Cloudinary upload failed: ${err.message || 'Unknown provider error'}`,
        502,
        'CLOUDINARY_UPLOAD_ERROR',
        err
      );
    }

    try {
      // 2. Persist MediaAsset record in PostgreSQL
      const mediaAsset = await prisma.mediaAsset.create({
        data: {
          originalFilename: path.basename(file.originalname),
          mediaType: resourceType,
          mimeType: file.mimetype,
          url: cloudinaryResult.url,
          secureUrl: cloudinaryResult.secure_url,
          cloudinaryPublicId: cloudinaryResult.public_id,
          format: cloudinaryResult.format || path.extname(file.originalname).replace('.', ''),
          bytes: cloudinaryResult.bytes || file.size,
          sizeFormatted: `${((cloudinaryResult.bytes || file.size) / (1024 * 1024)).toFixed(1)} MB`,
          width: cloudinaryResult.width || null,
          height: cloudinaryResult.height || null,
          durationSeconds: cloudinaryResult.duration || null,
          uploadedById: user.id,
        },
        include: {
          uploadedBy: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      // Audit log
      await prisma.activityLog.create({
        data: {
          actorId: user.id,
          action: ActivityAction.MEDIA_UPLOADED,
          targetType: 'MediaAsset',
          targetId: mediaAsset.id,
          description: `Uploaded ${resourceType.toLowerCase()} asset: ${mediaAsset.originalFilename}`,
          metadata: {
            size: mediaAsset.sizeFormatted,
            publicId: mediaAsset.cloudinaryPublicId,
          },
        },
      });

      return mediaAsset;
    } catch (dbError) {
      // Rollback Cloudinary asset if DB write fails to avoid orphaned cloud assets
      try {
        await deleteAssetFromCloudinary(
          cloudinaryResult.public_id,
          isVideo ? 'video' : 'image'
        );
      } catch (cleanupErr) {
        // Non-blocking log
      }
      throw dbError;
    }
  }

  /**
   * List media accessible to the user (Employees see their own; Admins see company-wide)
   */
  async listMedia(
    user: { id: string; role: Role },
    options: { type?: MediaType; page?: number; limit?: number }
  ) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.max(1, Math.min(50, options.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    // Role-based visibility: Employees only see their own uploads
    if (user.role !== Role.ADMIN) {
      where.uploadedById = user.id;
    }
    if (options.type) {
      where.mediaType = options.type;
    }

    const [total, items] = await Promise.all([
      prisma.mediaAsset.count({ where }),
      prisma.mediaAsset.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          uploadedBy: {
            select: { id: true, name: true, role: true },
          },
        },
      }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get media metadata by ID with ownership enforcement
   */
  async getMediaById(id: string, user: { id: string; role: Role }) {
    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
      include: {
        uploadedBy: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    if (!asset) {
      throw new AppError('Media asset not found.', 404, 'NOT_FOUND');
    }

    if (user.role !== Role.ADMIN && asset.uploadedById !== user.id) {
      throw new AppError('Access denied. You do not own this media asset.', 403, 'FORBIDDEN');
    }

    return asset;
  }

  /**
   * Delete media asset: verifies ownership, deletes from Cloudinary, then removes from DB
   */
  async deleteMedia(id: string, user: { id: string; role: Role }) {
    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
    });

    if (!asset) {
      throw new AppError('Media asset not found.', 404, 'NOT_FOUND');
    }

    if (user.role !== Role.ADMIN && asset.uploadedById !== user.id) {
      throw new AppError('Access denied. You do not have permission to delete this media asset.', 403, 'FORBIDDEN');
    }

    // Check if asset is attached to published content
    const attachedCount = await prisma.contentMedia.count({
      where: { mediaAssetId: id },
    });

    if (attachedCount > 0) {
      // Disassociate from content media
      await prisma.contentMedia.deleteMany({
        where: { mediaAssetId: id },
      });
    }

    // 1. Delete from Cloudinary
    await deleteAssetFromCloudinary(
      asset.cloudinaryPublicId,
      asset.mediaType === MediaType.VIDEO ? 'video' : 'image'
    );

    // 2. Remove record from database
    await prisma.mediaAsset.delete({
      where: { id },
    });

    // 3. Audit log
    await prisma.activityLog.create({
      data: {
        actorId: user.id,
        action: ActivityAction.MEDIA_DELETED,
        targetType: 'MediaAsset',
        targetId: id,
        description: `Deleted media asset: ${asset.originalFilename}`,
      },
    });

    return true;
  }
}

export const mediaService = new MediaService();
