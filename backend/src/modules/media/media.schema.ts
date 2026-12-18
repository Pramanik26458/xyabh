import { z } from 'zod';
import { MediaType } from '@prisma/client';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/webm',
];

export const MAX_IMAGE_FILE_SIZE = 15 * 1024 * 1024; // 15MB
export const MAX_VIDEO_FILE_SIZE = 100 * 1024 * 1024; // 100MB

export const mediaQuerySchema = z.object({
  query: z.object({
    type: z.nativeEnum(MediaType).optional(),
    page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
    limit: z.string().optional().transform((v) => (v ? Math.min(parseInt(v, 10), 50) : 20)),
  }),
});

export const mediaIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Media asset ID is required'),
  }),
});
