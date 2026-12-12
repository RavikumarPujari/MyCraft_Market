import crypto from 'crypto';
import type { Request, Response } from 'express';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-chars-long';
  process.env.ENCRYPTION_KEY = crypto.randomBytes(32).toString('base64');
  process.env.OTP_HMAC_KEY = 'test-otp-hmac-key-at-least-32-chars';
});

describe('Provenance & Anti-duplication Unit Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('stableStringify produces canonical JSON regardless of key order', async () => {
    const { stableStringify } = await import('../src/utils/hash');
    const a = { z: 1, a: { d: 4, b: 2 }, arr: [{ y: 2, x: 1 }] };
    const b = { a: { b: 2, d: 4 }, arr: [{ x: 1, y: 2 }], z: 1 };
    expect(stableStringify(a)).toBe(stableStringify(b));
  });

  it('sha256Hex is deterministic and hammingDistanceHex measures bit differences', async () => {
    const { hammingDistanceHex, sha256Hex } = await import('../src/utils/hash');
    const buf = Buffer.from('craft-marketplace-test-image');
    expect(sha256Hex(buf)).toBe(sha256Hex(Buffer.from('craft-marketplace-test-image')));
    expect(hammingDistanceHex('0000000000000000', '0000000000000000')).toBe(0);
    expect(hammingDistanceHex('0000000000000000', '000000000000000f')).toBe(4);
    expect(hammingDistanceHex('0000000000000000', '0000000000000003')).toBe(2);
  });

  it('generatePublicCode produces unique 10-char URL-safe codes', async () => {
    const { generatePublicCode } = await import('../src/utils/hash');
    const codes = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const code = generatePublicCode(10);
      expect(code).toMatch(/^[2-9A-HJ-NP-Z]{10}$/);
      codes.add(code);
    }
    expect(codes.size).toBe(100);
  });

  it('verifyChain validates intact chains and detects tampered payload with brokenAtIndex', async () => {
    const { ProvenanceEvent } = await import('../src/models');
    const { computeEventHash, verifyChain } = await import('../src/services/provenance');

    const t0 = new Date('2026-12-12T10:00:00.000Z');
    const t1 = new Date('2026-12-12T10:01:00.000Z');
    const payload0 = { productSlug: 'bowl', editionNo: 1 };
    const hash0 = computeEventHash('GENESIS', payload0, 'registered', t0);

    const payload1 = { duplicateFlag: 'clear', topScore: 0.1 };
    const hash1 = computeEventHash(hash0, payload1, 'duplicate_check_passed', t1);

    const events = [
      {
        eventType: 'registered',
        payload: payload0,
        prevHash: 'GENESIS',
        eventHash: hash0,
        occurredAt: t0,
      },
      {
        eventType: 'duplicate_check_passed',
        payload: payload1,
        prevHash: hash0,
        eventHash: hash1,
        occurredAt: t1,
      },
    ];

    vi.spyOn(ProvenanceEvent, 'find').mockReturnValue({
      sort: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(events),
      }),
    } as never);

    const validRes = await verifyChain('507f1f77bcf86cd799439011');
    expect(validRes).toEqual({ valid: true, totalEvents: 2 });

    // Tamper event 1 payload
    events[1].payload = { duplicateFlag: 'flagged', topScore: 0.99 } as never;
    const tamperedRes = await verifyChain('507f1f77bcf86cd799439011');
    expect(tamperedRes).toEqual({ valid: false, totalEvents: 2, brokenAtIndex: 1 });
  });

  it('checkDuplicate flags near-identical vectors or close phash', async () => {
    const { MediaEmbedding, Product } = await import('../src/models');
    const { embeddingProvider } = await import('../src/services/embedding');
    const { checkDuplicate } = await import('../src/services/provenance');

    const vec = await embeddingProvider.embedImage(Buffer.from('same-image-bytes'));

    vi.spyOn(MediaEmbedding, 'aggregate').mockRejectedValue(new Error('no vector index'));
    vi.spyOn(MediaEmbedding, 'find').mockReturnValue({
      select: vi.fn().mockReturnValue({
        limit: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue([
            {
              productId: '507f1f77bcf86cd799439022',
              mediaId: '507f1f77bcf86cd799439023',
              embedding: vec,
            },
          ]),
        }),
      }),
    } as never);

    vi.spyOn(Product, 'find').mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([{ media: [{ phash: 'abcdef1234567890' }] }]),
      }),
    } as never);

    const res = await checkDuplicate('507f1f77bcf86cd799439011', 'abcdef1234567890', vec);
    expect(res.duplicateFlag).toBe('flagged');
    expect(res.topScore).toBeGreaterThan(0.99);
    expect(res.minHammingDistance).toBe(0);
  });

  it('ProvenanceEvent rejects updateOne and deleteOne', async () => {
    const { ProvenanceEvent } = await import('../src/models');
    await expect(ProvenanceEvent.updateOne({}, { $set: { eventType: 'X' } })).rejects.toThrow(
      /append-only/i,
    );
    await expect(ProvenanceEvent.deleteOne({})).rejects.toThrow(/append-only/i);
  });

  it('public verify response returns under_review for flagged passport and excludes forbidden fields', async () => {
    const { Passport, ProvenanceEvent } = await import('../src/models');
    const { verifyPassportByCode } = await import('../src/controllers/verify.controller');

    vi.spyOn(Passport, 'findOne').mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({
            _id: '507f1f77bcf86cd799439030',
            publicCode: 'ABCD234567',
            editionNo: 1,
            contentHash: 'hash123',
            duplicateFlag: 'flagged',
            createdAt: new Date('2026-12-12T10:00:00.000Z'),
            productId: {
              slug: 'test-bowl',
              translations: { en: { title: 'Test Bowl' } },
              craftId: {
                slug: 'jaipur-blue-pottery',
                isGiTagged: true,
                translations: { en: { name: 'Jaipur Blue Pottery' } },
                regionId: { state: 'Rajasthan', cluster: 'Jaipur' },
              },
            },
            artisanId: {
              slug: 'ramesh-kumawat',
              displayName: 'Ramesh Kumawat',
            },
          }),
        }),
      }),
    } as never);

    vi.spyOn(ProvenanceEvent, 'find').mockReturnValue({
      sort: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([]),
      }),
    } as never);

    let jsonBody: unknown;
    const req = { params: { code: 'ABCD234567' }, query: { lang: 'en' } } as unknown as Request;
    const res = {
      json: (body: unknown) => {
        jsonBody = body;
      },
    } as unknown as Response;

    await verifyPassportByCode(req, res);

    const serialized = JSON.stringify(jsonBody);
    expect((jsonBody as { data: { verificationStatus: string } }).data.verificationStatus).toBe(
      'under_review',
    );
    for (const forbidden of ['topScore', 'duplicateFlag', 'matched', 'phone', 'sha256', 'phash']) {
      expect(serialized).not.toContain(forbidden);
    }
  });
});
