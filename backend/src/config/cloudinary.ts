import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';
import { env } from './env';
import { logger } from './logger';
import { AppError } from '../utils/response';

if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  logger.info('Cloudinary configured successfully');
} else {
  logger.warn('Cloudinary credentials not provided in environment variables');
}

export { cloudinary };

export interface CloudinaryUploadOptions {
  folder?: string;
  resource_type?: 'image' | 'video' | 'auto';
  quality?: string | number;
  fetch_format?: string;
}

export const uploadBufferToCloudinary = (
  buffer: Buffer,
  options: CloudinaryUploadOptions = {}
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      return reject(
        new AppError(
          'Cloudinary service is not configured on the server. Please verify environment credentials.',
          500,
          'CLOUDINARY_CONFIG_MISSING'
        )
      );
    }

    const isVideo = options.resource_type === 'video';
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'mhtechin_cms/content',
        resource_type: options.resource_type || 'auto',
        timeout: 120000,
        ...(!isVideo
          ? {
              quality: options.quality || 'auto',
              fetch_format: options.fetch_format || 'auto',
            }
          : {}),
      },
      (error, result) => {
        if (error) {
          logger.error({ err: error }, 'Cloudinary upload stream failed');
          return reject(
            new AppError(
              `Cloudinary upload failed: ${error.message || 'Unknown provider error'}`,
              502,
              'CLOUDINARY_UPLOAD_ERROR',
              error
            )
          );
        }
        if (!result) {
          return reject(new AppError('Cloudinary returned empty result', 502, 'CLOUDINARY_EMPTY_RESULT'));
        }
        resolve(result);
      }
    );

    const readable = Readable.from(buffer);
    readable.pipe(uploadStream);
  });
};

export const deleteAssetFromCloudinary = async (
  publicId: string,
  resourceType: 'image' | 'video' = 'image'
): Promise<any> => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    logger.warn('Skipping Cloudinary asset deletion: credentials not configured');
    return { result: 'skipped' };
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return result;
  } catch (error: any) {
    logger.error({ err: error, publicId }, 'Failed to delete asset from Cloudinary');
    throw new AppError(
      `Cloudinary asset deletion failed: ${error.message || 'Unknown error'}`,
      502,
      'CLOUDINARY_DELETE_ERROR'
    );
  }
};
