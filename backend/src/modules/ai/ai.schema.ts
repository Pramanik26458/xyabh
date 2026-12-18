import { z } from 'zod';
import { PlatformType } from '@prisma/client';

export const platformTypeSchema = z.nativeEnum(PlatformType);

export const generateContentSchema = z.object({
  body: z.object({
    topic: z.string().trim().min(3, 'Topic must be at least 3 characters').max(500),
    campaignObjective: z.string().trim().max(300).optional(),
    targetAudience: z.string().trim().max(300).optional(),
    tone: z.enum(['professional', 'thought_leader', 'casual', 'technical', 'inspiring']).optional().default('professional'),
    platforms: z.array(platformTypeSchema).min(1, 'At least one target platform must be selected').default([PlatformType.LINKEDIN]),
    useResearch: z.boolean().optional().default(false),
    additionalInstructions: z.string().trim().max(1000).optional(),
  }),
});

export const researchTopicSchema = z.object({
  body: z.object({
    query: z.string().trim().min(3, 'Search query must be at least 3 characters').max(300),
    maxResults: z.number().int().min(1).max(10).optional().default(5),
    searchDepth: z.enum(['basic', 'advanced']).optional().default('basic'),
  }),
});

export const rewriteContentSchema = z.object({
  body: z.object({
    content: z.string().trim().min(5, 'Content to rewrite must be at least 5 characters').max(5000),
    instruction: z.enum([
      'make_shorter',
      'more_professional',
      'more_engaging',
      'add_cta',
      'change_tone',
      'custom',
    ]).optional().default('more_engaging'),
    customInstruction: z.string().trim().max(500).optional(),
    platform: platformTypeSchema.optional(),
    tone: z.string().optional(),
  }),
});

export const repurposeContentSchema = z.object({
  body: z.object({
    content: z.string().trim().min(5, 'Source content must be at least 5 characters').max(5000),
    fromPlatform: platformTypeSchema,
    toPlatform: platformTypeSchema,
    tone: z.string().optional(),
  }),
});

export const generateHashtagsSchema = z.object({
  body: z.object({
    topic: z.string().trim().min(3, 'Topic is required').max(300),
    platform: platformTypeSchema.optional().default(PlatformType.LINKEDIN),
    count: z.number().int().min(1).max(30).optional().default(8),
  }),
});

export const generateIdeasSchema = z.object({
  body: z.object({
    industry: z.string().trim().max(200).optional().default('Enterprise Software & AI'),
    topic: z.string().trim().max(300).optional(),
    count: z.number().int().min(1).max(10).optional().default(5),
  }),
});

export const chatAssistantSchema = z.object({
  body: z.object({
    message: z.string().trim().min(1, 'Message cannot be empty').max(2000),
    history: z
      .array(
        z.object({
          sender: z.enum(['user', 'ai']),
          text: z.string(),
        })
      )
      .optional()
      .default([]),
  }),
});

export type GenerateContentInput = z.infer<typeof generateContentSchema>['body'];
export type ResearchTopicInput = z.infer<typeof researchTopicSchema>['body'];
export type RewriteContentInput = z.infer<typeof rewriteContentSchema>['body'];
export type RepurposeContentInput = z.infer<typeof repurposeContentSchema>['body'];
export type GenerateHashtagsInput = z.infer<typeof generateHashtagsSchema>['body'];
export type GenerateIdeasInput = z.infer<typeof generateIdeasSchema>['body'];
export type ChatAssistantInput = z.infer<typeof chatAssistantSchema>['body'];

// ==========================================
// AI Output Validation Schemas
// ==========================================

export const platformContentOutputSchema = z.object({
  caption: z.string().default(''),
  description: z.string().default(''),
  subject: z.string().default(''),
  hashtags: z.string().default(''),
  callToAction: z.string().default(''),
  suggestedMedia: z.string().default(''),
});

export const modelRawOutputSchema = z.object({
  title: z.string().min(1, 'Generated title cannot be empty'),
  brief: z.string().optional().default(''),
  platformData: z.record(z.string(), z.any()),
  hashtags: z.array(z.string()).optional().default([]),
});

export const researchSourceSchema = z.object({
  title: z.string(),
  url: z.string().url('Source URL must be a valid URL'),
  snippet: z.string().optional(),
  publishedDate: z.string().optional(),
});

export type PlatformContentOutput = z.infer<typeof platformContentOutputSchema>;
export type ModelRawOutput = z.infer<typeof modelRawOutputSchema>;
export type ResearchSourceOutput = z.infer<typeof researchSourceSchema>;
