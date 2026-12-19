import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const envSchema = z.object({
  PORT: z.string().default('5000').transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_PREFIX: z.string().default('/api/v1'),
  FRONTEND_URL: z.string().default('http://localhost:3000'),

  DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/postkaro_cms?schema=public'),

  JWT_ACCESS_SECRET: z.string().min(16).default('postkaro_enterprise_jwt_access_secret_key_minimum_32_characters_long_12345'),
  JWT_REFRESH_SECRET: z.string().min(16).default('postkaro_enterprise_jwt_refresh_secret_key_minimum_32_characters_long_67890'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  CREDENTIAL_ENCRYPTION_KEY: z.string().default('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'),

  REDIS_URL: z.string().default('redis://localhost:6379'),

  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Email / Resend Integration
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().default('PostKaro <onboarding@resend.dev>'),

  GROQ_API_KEY: z.string().optional(),
  GROQ_MODEL: z.string().default('openai/gpt-oss-120b'),
  TAVILY_API_KEY: z.string().optional(),
  AI_MAX_TOKENS: z.string().default('2048').transform((val) => parseInt(val, 10)),
  AI_TEMPERATURE: z.string().default('0.7').transform((val) => parseFloat(val)),
  AI_TIMEOUT_MS: z.string().default('30000').transform((val) => parseInt(val, 10)),

  // Buffer Integration
  BUFFER_ENABLED: z
    .string()
    .default('true')
    .transform((val) => val === 'true'),
  BUFFER_API_URL: z.string().default('https://api.buffer.com'),
  BUFFER_API_KEY: z.string().optional(),
  BUFFER_DEFAULT_ORGANIZATION_ID: z.string().optional(),
  BUFFER_ORGANIZATION_ID: z.string().optional(),
  BUFFER_INSTAGRAM_CHANNEL_ID: z.string().optional(),
  BUFFER_FACEBOOK_CHANNEL_ID: z.string().optional(),
  BUFFER_TIMEOUT_MS: z
    .string()
    .default('15000')
    .transform((val) => parseInt(val, 10)),

  // LinkedIn Integration
  LINKEDIN_ACCESS_TOKEN: z.string().optional(),
  LINKEDIN_MEMBER_URN: z.string().optional(),
  LINKEDIN_ACCESS_TOKEN_EXPIRES_AT: z.string().optional(),
  LINKEDIN_PUBLISHING_PROVIDER: z.string().default('direct'),

  // Scheduler Configuration
  SCHEDULER_ENABLED: z
    .string()
    .default('true')
    .transform((val) => val === 'true'),
  PUBLISH_JOB_POLL_INTERVAL_MS: z
    .string()
    .default('30000')
    .transform((val) => parseInt(val, 10)),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.format());
  throw new Error('Invalid environment configuration');
}

export const env = parsed.data;
