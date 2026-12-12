import crypto from 'crypto';
import type { Request, Response } from 'express';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IExtractor } from '../src/agents/extract';

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-chars-long';
  process.env.ENCRYPTION_KEY = crypto.randomBytes(32).toString('base64');
  process.env.OTP_HMAC_KEY = 'test-otp-hmac-key-at-least-32-chars';
});

describe('AI Studio Unit Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('presignUploadBodySchema rejects wrong MIME type and oversized files', async () => {
    const { MAX_PHOTO_BYTES, MAX_VOICE_BYTES, presignUploadBodySchema } = await import(
      '../src/services/storage'
    );

    expect(
      presignUploadBodySchema.safeParse({
        kind: 'photo',
        mimeType: 'image/gif',
        sizeBytes: 1024,
      }).success,
    ).toBe(false);

    expect(
      presignUploadBodySchema.safeParse({
        kind: 'photo',
        mimeType: 'image/jpeg',
        sizeBytes: MAX_PHOTO_BYTES + 1,
      }).success,
    ).toBe(false);

    expect(
      presignUploadBodySchema.safeParse({
        kind: 'voice',
        mimeType: 'audio/mp4',
        sizeBytes: MAX_VOICE_BYTES + 1,
      }).success,
    ).toBe(false);

    expect(
      presignUploadBodySchema.safeParse({
        kind: 'photo',
        mimeType: 'image/webp',
        sizeBytes: 500_000,
      }).success,
    ).toBe(true);
  });

  it('runExtractWithRetry rejects invalid extract output and retries once', async () => {
    const { runExtractWithRetry } = await import('../src/agents/extract');

    let calls = 0;
    const flakyExtractor: IExtractor = {
      modelName: 'test-model',
      promptVersion: 'v1',
      async extract() {
        calls += 1;
        if (calls === 1) {
          return { craft: 'x' }; // invalid: missing materials, technique, suggestedCategorySlug
        }
        return {
          craft: 'Blue Pottery',
          materials: ['Quartz'],
          motifs: ['Lotus'],
          colors: ['Blue'],
          technique: 'Hand-glazed',
          suggestedCategorySlug: 'tableware',
        };
      },
    };

    const result = await runExtractWithRetry(flakyExtractor, {
      craftName: 'Blue Pottery',
      photoCount: 1,
    });
    expect(calls).toBe(2);
    expect(result.craft).toBe('Blue Pottery');

    const alwaysBadExtractor: IExtractor = {
      modelName: 'test-model',
      promptVersion: 'v1',
      async extract() {
        return { invalid: true };
      },
    };

    await expect(
      runExtractWithRetry(alwaysBadExtractor, { craftName: 'Blue Pottery', photoCount: 1 }),
    ).rejects.toThrow();
  });

  it('pricing clamp and artisan floor rejection (422 PRICE_BELOW_FLOOR)', async () => {
    const { Product } = await import('../src/models');
    const { assertPriceAboveArtisanFloor, calculatePricingBreakdown, clamp } = await import(
      '../src/services/pricing'
    );

    expect(clamp(50, 100, 200)).toBe(100);
    expect(clamp(250, 100, 200)).toBe(200);
    expect(clamp(150, 100, 200)).toBe(150);

    vi.spyOn(Product, 'find').mockReturnValue({
      select: vi.fn().mockReturnValue({
        limit: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue([]),
        }),
      }),
    } as never);

    const breakdown = await calculatePricingBreakdown({
      materialsMinor: 10000,
      labourHours: 8,
      artisanHourlyRateMinor: 30000,
      overheadMinor: 5000,
      complexityMultiplier: 1.1,
      packagingMinor: 5000,
    });
    expect(breakdown.totalMinor).toBeGreaterThanOrEqual(breakdown.floorTotalMinor);

    expect(() =>
      assertPriceAboveArtisanFloor(100000, 30000, 8, 10000, 5000),
    ).toThrowError(/below artisan floor/i);

    try {
      assertPriceAboveArtisanFloor(100000, 30000, 8, 10000, 5000);
    } catch (err) {
      expect((err as { statusCode: number; code: string }).statusCode).toBe(422);
      expect((err as { statusCode: number; code: string }).code).toBe('PRICE_BELOW_FLOOR');
    }
  });

  it('getSubmission returns 404 (not 403) when owned by another artisan', async () => {
    const { Artisan, Submission } = await import('../src/models');
    const { getSubmission } = await import('../src/controllers/studio.controller');

    vi.spyOn(Artisan, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: '507f1f77bcf86cd799439011' }),
    } as never);
    vi.spyOn(Submission, 'findOne').mockResolvedValue(null as never);

    const req = {
      user: { id: '507f1f77bcf86cd799439099', role: 'artisan', preferredLanguage: 'en' },
      params: { id: '507f1f77bcf86cd799439022' },
    } as unknown as Request;
    const res = {} as Response;

    await expect(getSubmission(req, res)).rejects.toMatchObject({
      statusCode: 404,
      code: 'SUBMISSION_NOT_FOUND',
    });
  });

  it('mock pipeline reaches awaiting_artisan without publishing or creating a passport', async () => {
    const {
      AiJob,
      Artisan,
      Category,
      Craft,
      MediaEmbedding,
      Passport,
      PriceSuggestion,
      Product,
      Submission,
    } = await import('../src/models');
    const { runStudioPipeline } = await import('../src/agents/orchestrator');

    const subDoc = {
      _id: '507f1f77bcf86cd799439055',
      artisanId: '507f1f77bcf86cd799439011',
      craftId: '507f1f77bcf86cd799439012',
      photoKeys: ['raw/art1/photo-1.jpg'],
      cleanedPhotoKeys: [],
      voiceKey: 'raw/art1/voice-1.mp3',
      status: 'queued',
      currentStep: undefined as string | undefined,
      stepResults: {} as Record<string, unknown>,
      productId: null as unknown,
      markModified: vi.fn(),
      save: vi.fn().mockResolvedValue(undefined),
    };

    vi.spyOn(Submission, 'findById').mockResolvedValue(subDoc as never);
    vi.spyOn(Artisan, 'findById').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        _id: '507f1f77bcf86cd799439011',
        displayName: 'Ramesh Kumawat',
        minHourlyRateMinor: 35000,
      }),
    } as never);
    vi.spyOn(Craft, 'findById').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        _id: '507f1f77bcf86cd799439012',
        slug: 'jaipur-blue-pottery',
        isGiTagged: true,
        translations: { en: { name: 'Jaipur Blue Pottery' } },
      }),
    } as never);
    vi.spyOn(Category, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: '507f1f77bcf86cd799439013' }),
    } as never);
    vi.spyOn(Product, 'find').mockReturnValue({
      select: vi.fn().mockReturnValue({
        limit: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue([]),
        }),
      }),
    } as never);
    vi.spyOn(MediaEmbedding, 'aggregate').mockResolvedValue([] as never);
    vi.spyOn(MediaEmbedding, 'estimatedDocumentCount').mockResolvedValue(0);

    let createdProductStatus = '';
    vi.spyOn(Product, 'create').mockImplementation((async (doc: { status: string }) => {
      createdProductStatus = doc.status;
      return { _id: '507f1f77bcf86cd799439077', slug: 'handcrafted-piece', ...doc };
    }) as never);

    vi.spyOn(PriceSuggestion, 'create').mockResolvedValue({} as never);
    vi.spyOn(AiJob, 'create').mockImplementation((async () => ({
      status: 'running',
      save: vi.fn().mockResolvedValue(undefined),
    })) as never);
    vi.spyOn(AiJob, 'updateMany').mockResolvedValue({} as never);
    const passportCreateSpy = vi.spyOn(Passport, 'create');

    await runStudioPipeline(subDoc._id);

    expect(subDoc.status).toBe('awaiting_artisan');
    expect(createdProductStatus).toBe('awaiting_artisan');
    expect(passportCreateSpy).not.toHaveBeenCalled();
  });
});
