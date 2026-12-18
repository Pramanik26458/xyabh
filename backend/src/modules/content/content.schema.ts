import { z } from 'zod';
import { PlatformType, ContentStatus } from '@prisma/client';

export const platformContentInputSchema = z.object({
  caption: z.string().optional().default(''),
  description: z.string().optional().default(''),
  subject: z.string().optional().default(''),
  hashtags: z.string().optional().default(''),
});

export const createContentSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title cannot exceed 200 characters').trim(),
    brief: z.string().optional(),
    status: z
      .nativeEnum(ContentStatus)
      .optional()
      .default(ContentStatus.DRAFT)
      .refine(
        (status) => status === ContentStatus.DRAFT || status === ContentStatus.PENDING_REVIEW,
        {
          message: 'Initial content status must be either DRAFT or PENDING_REVIEW',
        }
      ),
    platforms: z
      .array(z.nativeEnum(PlatformType, { errorMap: () => ({ message: 'Invalid platform selected' }) }))
      .min(1, 'At least one target platform must be selected'),
    platformData: z.record(z.nativeEnum(PlatformType), platformContentInputSchema).optional().default({}),
    mediaAssetIds: z.array(z.string().min(1)).optional().default([]),
  }),
});

export const updateContentSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Content item ID is required'),
  }),
  body: z.object({
    title: z.string().min(3).max(200).trim().optional(),
    brief: z.string().optional(),
    status: z
      .nativeEnum(ContentStatus)
      .optional()
      .refine(
        (status) => !status || status === ContentStatus.DRAFT || status === ContentStatus.PENDING_REVIEW,
        {
          message: 'Employees cannot directly transition content to APPROVED or PUBLISHED',
        }
      ),
    platforms: z.array(z.nativeEnum(PlatformType)).min(1).optional(),
    platformData: z.record(z.nativeEnum(PlatformType), platformContentInputSchema).optional(),
    mediaAssetIds: z.array(z.string().min(1)).optional(),
  }),
});

export const contentIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Content item ID is required'),
  }),
});

export const contentQuerySchema = z.object({
  query: z.object({
    status: z.nativeEnum(ContentStatus).optional(),
    platform: z.nativeEnum(PlatformType).optional(),
    authorId: z.string().optional(),
    search: z.string().optional(),
    page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
    limit: z.string().optional().transform((v) => (v ? Math.min(parseInt(v, 10), 50) : 10)),
    sortBy: z.enum(['createdAt', 'updatedAt', 'title']).optional().default('createdAt'),
    order: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
});

export const submitContentSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Content item ID is required'),
  }),
});

export const approveContentSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Content item ID is required'),
  }),
  body: z
    .object({
      expectedVersion: z.number().int().min(1).optional(),
    })
    .optional(),
});

export const rejectContentSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Content item ID is required'),
  }),
  body: z.object({
    reason: z
      .string()
      .trim()
      .min(3, 'Rejection reason must be at least 3 characters long')
      .max(1000, 'Rejection reason cannot exceed 1000 characters'),
    expectedVersion: z.number().int().min(1).optional(),
  }),
});

export type CreateContentInput = z.infer<typeof createContentSchema>['body'];
export type UpdateContentInput = z.infer<typeof updateContentSchema>['body'];
export type RejectContentInput = z.infer<typeof rejectContentSchema>['body'];
