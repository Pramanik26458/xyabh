import { Request, Response, NextFunction } from 'express';
import { mediaService } from './media.service';
import { successResponse } from '../../utils/response';
import multer from 'multer';
import { AppError } from '../../utils/response';
import { MAX_VIDEO_FILE_SIZE } from './media.schema';
import { MediaType } from '@prisma/client';

// Multer memory storage configuration
const storage = multer.memoryStorage();
export const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_VIDEO_FILE_SIZE, // 100MB top ceiling
  },
  fileFilter: (req, file, cb) => {
    // Basic pre-check; detailed MIME validation handled inside service
    cb(null, true);
  },
});

export class MediaController {
  async upload(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError('No file attached to the upload request. Field "file" is required.', 400, 'FILE_REQUIRED');
      }

      const mediaAsset = await mediaService.uploadMedia(
        {
          buffer: req.file.buffer,
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
        },
        req.user!
      );

      return successResponse(
        res,
        {
          id: mediaAsset.id,
          name: mediaAsset.originalFilename,
          type: mediaAsset.mediaType.toLowerCase(),
          mimeType: mediaAsset.mimeType,
          size: mediaAsset.sizeFormatted,
          bytes: mediaAsset.bytes,
          url: mediaAsset.secureUrl,
          secureUrl: mediaAsset.secureUrl,
          cloudinaryPublicId: mediaAsset.cloudinaryPublicId,
          format: mediaAsset.format,
          width: mediaAsset.width,
          height: mediaAsset.height,
          duration: mediaAsset.durationSeconds,
          createdAt: mediaAsset.createdAt,
        },
        'Media asset uploaded successfully',
        201
      );
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const type = req.query.type as MediaType | undefined;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

      const result = await mediaService.listMedia(req.user!, { type, page, limit });

      return successResponse(res, result.items, 'Media assets retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const asset = await mediaService.getMediaById(req.params.id as string, req.user!);
      return successResponse(res, asset, 'Media asset retrieved', 200);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await mediaService.deleteMedia(req.params.id as string, req.user!);
      return successResponse(res, null, 'Media asset deleted successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const mediaController = new MediaController();
