import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { z } from 'zod';
import { env } from '../config/env';

export const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const VOICE_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/wav',
  'audio/webm',
] as const;

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VOICE_BYTES = 15 * 1024 * 1024; // 15 MB

export const presignUploadBodySchema = z
  .object({
    kind: z.enum(['photo', 'voice']),
    mimeType: z.string().trim().toLowerCase(),
    sizeBytes: z.coerce.number().int().positive(),
  })
  .superRefine((val, ctx) => {
    if (val.kind === 'photo') {
      if (!(PHOTO_MIME_TYPES as readonly string[]).includes(val.mimeType)) {
        ctx.addIssue({
          code: 'custom',
          path: ['mimeType'],
          message: `Photo MIME type must be one of: ${PHOTO_MIME_TYPES.join(', ')}`,
        });
      }
      if (val.sizeBytes > MAX_PHOTO_BYTES) {
        ctx.addIssue({
          code: 'custom',
          path: ['sizeBytes'],
          message: `Photo size exceeds 10 MB limit (${MAX_PHOTO_BYTES} bytes)`,
        });
      }
    } else {
      if (!(VOICE_MIME_TYPES as readonly string[]).includes(val.mimeType)) {
        ctx.addIssue({
          code: 'custom',
          path: ['mimeType'],
          message: `Voice MIME type must be one of: ${VOICE_MIME_TYPES.join(', ')}`,
        });
      }
      if (val.sizeBytes > MAX_VOICE_BYTES) {
        ctx.addIssue({
          code: 'custom',
          path: ['sizeBytes'],
          message: `Voice size exceeds 15 MB limit (${MAX_VOICE_BYTES} bytes)`,
        });
      }
    }
  });

export interface PresignedUploadResult {
  uploadUrl: string;
  storageKey: string;
  expiresInSeconds: number;
}

export interface IStorage {
  putObject(key: string, data: Buffer): Promise<string>;
  getObject(key: string): Promise<Buffer>;
  exists(key: string): Promise<boolean>;
}

export interface IUploadStorage extends IStorage {
  createPresignedUpload(
    artisanId: string,
    kind: 'photo' | 'voice',
    mimeType: string,
  ): Promise<PresignedUploadResult>;
}

function extFromMime(mimeType: string): string {
  const map: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'audio/mpeg': 'mp3',
    'audio/mp4': 'm4a',
    'audio/x-m4a': 'm4a',
    'audio/wav': 'wav',
    'audio/webm': 'webm',
  };
  return map[mimeType] ?? 'bin';
}

export class LocalStorageService implements IUploadStorage {
  private readonly baseDir: string;

  constructor(baseDir = env.STORAGE_LOCAL_DIR) {
    this.baseDir = path.resolve(process.cwd(), baseDir);
  }

  private resolveSafePath(key: string): string {
    const normalized = key.replace(/\\/g, '/').replace(/^\/+/, '');
    const fullPath = path.resolve(this.baseDir, normalized);
    if (!fullPath.startsWith(this.baseDir)) {
      throw new Error(`Invalid storage key path traversal: ${key}`);
    }
    return fullPath;
  }

  async putObject(key: string, data: Buffer): Promise<string> {
    const fullPath = this.resolveSafePath(key);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, data);
    return key;
  }

  async getObject(key: string): Promise<Buffer> {
    const fullPath = this.resolveSafePath(key);
    return fs.readFile(fullPath);
  }

  async exists(key: string): Promise<boolean> {
    try {
      const fullPath = this.resolveSafePath(key);
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  async createPresignedUpload(
    artisanId: string,
    kind: 'photo' | 'voice',
    mimeType: string,
  ): Promise<PresignedUploadResult> {
    const id = crypto.randomBytes(8).toString('hex');
    const ext = extFromMime(mimeType);
    const storageKey = `raw/${artisanId}/${kind}-${Date.now()}-${id}.${ext}`;
    return {
      uploadUrl: `local://${storageKey}`,
      storageKey,
      expiresInSeconds: 900,
    };
  }
}

export class S3UploadStorageStub implements IUploadStorage {
  private assertConfigured(): void {
    if (!env.S3_ENDPOINT || !env.S3_BUCKET || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY) {
      throw new Error('S3/R2 storage is not configured');
    }
  }

  async putObject(): Promise<string> {
    this.assertConfigured();
    throw new Error('S3/R2 putObject not yet implemented');
  }

  async getObject(): Promise<Buffer> {
    this.assertConfigured();
    throw new Error('S3/R2 getObject not yet implemented');
  }

  async exists(): Promise<boolean> {
    this.assertConfigured();
    return false;
  }

  async createPresignedUpload(): Promise<PresignedUploadResult> {
    this.assertConfigured();
    throw new Error('S3/R2 presigned upload not yet implemented');
  }
}

const hasS3Config = Boolean(
  env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY,
);

export const storageService: IUploadStorage = hasS3Config
  ? new S3UploadStorageStub()
  : new LocalStorageService();
