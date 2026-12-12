import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const boolFromEnv = (defaultValue: boolean) =>
  z
    .string()
    .optional()
    .transform((val) => {
      if (val === undefined || val === '') return defaultValue;
      return val.toLowerCase() === 'true' || val === '1';
    });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  MONGO_URI: z.string().optional().default(''),
  PROVENANCE_MONGO_URI: z.string().optional().default(''),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().int().positive().default(7),
  ENCRYPTION_KEY: z
    .string()
    .refine((val) => {
      try {
        return Buffer.from(val, 'base64').length === 32;
      } catch {
        return false;
      }
    }, 'ENCRYPTION_KEY must be a base64-encoded 32-byte key'),
  OTP_HMAC_KEY: z.string().min(16, 'OTP_HMAC_KEY must be at least 16 characters'),
  ADMIN_SEED_PHONE: z.string().optional().default('+919811000099'),
  DUPLICATE_SIM_THRESHOLD: z.coerce.number().min(0).max(1).default(0.92),
  PUBLIC_WEB_URL: z.string().default('http://localhost:5173'),
  STORAGE_LOCAL_DIR: z.string().default('./storage'),
  USE_MOCK_AI: boolFromEnv(true),
  USE_MOCK_SPEECH: boolFromEnv(true),
  USE_MOCK_IMAGE_CLEANUP: boolFromEnv(true),
  USE_MOCK_EMBEDDINGS: boolFromEnv(true),
  USE_MOCK_PAYMENTS: boolFromEnv(true),
  USE_MOCK_OTP: boolFromEnv(true),
  STUDIO_MOCK_PROVIDERS: boolFromEnv(true),
  REDIS_URL: z.string().optional().default(''),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_BUCKET: z.string().optional().default(''),
  S3_ACCESS_KEY_ID: z.string().optional().default(''),
  S3_SECRET_ACCESS_KEY: z.string().optional().default(''),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.issues);
  process.exit(1);
}

if (parsed.data.NODE_ENV === 'production' && !parsed.data.REDIS_URL) {
  console.error('REDIS_URL is required in production');
  process.exit(1);
}

export const env = parsed.data;
