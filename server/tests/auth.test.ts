import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// Set deterministic test env before importing app modules
beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-chars-long';
  process.env.ENCRYPTION_KEY = crypto.randomBytes(32).toString('base64');
  process.env.OTP_HMAC_KEY = 'test-otp-hmac-key-at-least-32-chars';
});

describe('Auth & Crypto Unit Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('encryptField / decryptField round-trips phone numbers and normalizePhoneE164 defaults to +91', async () => {
    const { decryptField, encryptField, normalizePhoneE164 } = await import('../src/utils/crypto');

    const normalized = normalizePhoneE164('9876543210');
    expect(normalized).toBe('+919876543210');

    const encrypted = encryptField(normalized);
    expect(encrypted).not.toContain('9876543210');
    expect(encrypted.split('.')).toHaveLength(3);

    const decrypted = decryptField(encrypted);
    expect(decrypted).toBe('+919876543210');
  });

  it('rejects expired OTP with OTP_EXPIRED', async () => {
    const { OtpCode } = await import('../src/models');
    const { hmacSha256 } = await import('../src/utils/crypto');
    const { verifyOtpAndIssueTokens } = await import('../src/services/auth');

    const phoneHash = hmacSha256('+919876543210');
    vi.spyOn(OtpCode, 'findOne').mockReturnValue({
      sort: vi.fn().mockResolvedValue({
        phoneHash,
        codeHash: hmacSha256(`${phoneHash}:123456`),
        expiresAt: new Date(Date.now() - 10_000),
        attempts: 0,
        maxAttempts: 5,
        consumedAt: null,
      }),
    } as never);

    await expect(verifyOtpAndIssueTokens('9876543210', '123456')).rejects.toMatchObject({
      statusCode: 400,
      code: 'OTP_EXPIRED',
    });
  });

  it('locks out OTP verification after 5 wrong attempts (OTP_MAX_ATTEMPTS)', async () => {
    const { OtpCode } = await import('../src/models');
    const { hmacSha256 } = await import('../src/utils/crypto');
    const { verifyOtpAndIssueTokens } = await import('../src/services/auth');

    const phoneHash = hmacSha256('+919876543211');
    const otpRecord = {
      phoneHash,
      codeHash: hmacSha256(`${phoneHash}:654321`),
      expiresAt: new Date(Date.now() + 60_000),
      attempts: 0,
      maxAttempts: 5,
      consumedAt: null,
      save: vi.fn().mockResolvedValue(undefined),
    };

    vi.spyOn(OtpCode, 'findOne').mockReturnValue({
      sort: vi.fn().mockResolvedValue(otpRecord),
    } as never);

    for (let i = 0; i < 5; i++) {
      await expect(verifyOtpAndIssueTokens('+919876543211', '000000')).rejects.toMatchObject({
        statusCode: 401,
        code: 'INVALID_OTP',
      });
    }

    expect(otpRecord.attempts).toBe(5);

    await expect(verifyOtpAndIssueTokens('+919876543211', '654321')).rejects.toMatchObject({
      statusCode: 429,
      code: 'OTP_MAX_ATTEMPTS',
    });
  });

  it('rotates refresh token and rejects reuse of old refresh token', async () => {
    const { RefreshToken, User } = await import('../src/models');
    const { hmacSha256 } = await import('../src/utils/crypto');
    const { rotateRefreshToken } = await import('../src/services/auth');

    const oldRaw = 'a'.repeat(64);
    const oldHash = hmacSha256(oldRaw);

    const tokenDoc = {
      userId: '507f1f77bcf86cd799439011',
      tokenHash: oldHash,
      familyId: 'fam-1',
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null as Date | null,
      replacedByHash: null as string | null,
      save: vi.fn().mockImplementation(async () => undefined),
    };

    vi.spyOn(RefreshToken, 'findOne').mockResolvedValue(tokenDoc as never);
    vi.spyOn(RefreshToken, 'create').mockResolvedValue({} as never);
    const updateManySpy = vi.spyOn(RefreshToken, 'updateMany').mockResolvedValue({} as never);
    vi.spyOn(User, 'findById').mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      role: 'buyer',
      preferredLanguage: 'en',
      preferredCurrency: 'INR',
      deletedAt: null,
      createdAt: new Date(),
    } as never);

    const rotated = await rotateRefreshToken(oldRaw);
    expect(rotated.accessToken).toBeTruthy();
    expect(rotated.refreshToken).not.toBe(oldRaw);
    expect(tokenDoc.revokedAt).toBeInstanceOf(Date);

    // Reusing the old token now must fail with REFRESH_TOKEN_REUSED and revoke family
    await expect(rotateRefreshToken(oldRaw)).rejects.toMatchObject({
      statusCode: 401,
      code: 'REFRESH_TOKEN_REUSED',
    });
    expect(updateManySpy).toHaveBeenCalledWith(
      { familyId: 'fam-1', revokedAt: null },
      expect.objectContaining({ $set: expect.any(Object) }),
    );
  });

  it('requireRole returns 403 for buyer on admin routes', async () => {
    const { requireRole } = await import('../src/middleware/auth');

    const middleware = requireRole('admin');
    const req = {
      user: {
        id: '507f1f77bcf86cd799439011',
        role: 'buyer',
        preferredLanguage: 'en',
        preferredCurrency: 'INR',
      },
    } as unknown as Request;
    const res = {} as Response;
    const next = vi.fn() as unknown as NextFunction;

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = (next as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(err).toMatchObject({
      statusCode: 403,
      code: 'FORBIDDEN',
    });
  });
});
