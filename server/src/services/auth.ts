import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { OtpCode, RefreshToken, User, type IUser, type UserRole } from '../models';
import {
  encryptField,
  generateNumericOtp,
  generateOpaqueToken,
  hmacSha256,
  normalizePhoneE164,
} from '../utils/crypto';
import { smsProvider } from './sms';

const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_PHONE_WINDOW_MS = 10 * 60 * 1000;
const OTP_PHONE_MAX_PER_WINDOW = 3;

export function sanitizeUser(user: Pick<IUser, '_id' | 'role' | 'preferredLanguage' | 'preferredCurrency' | 'createdAt'>) {
  return {
    id: String(user._id),
    role: user.role,
    preferredLanguage: user.preferredLanguage,
    preferredCurrency: user.preferredCurrency,
    createdAt: user.createdAt,
  };
}

export function signAccessToken(userId: string, role: UserRole, otpVerifiedAt?: number): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign({ sub: userId, role, ...(otpVerifiedAt ? { otpVerifiedAt } : {}) }, env.JWT_SECRET, options);
}

export async function requestOtp(rawPhone: string): Promise<{ expiresInSeconds: number; devCode?: string }> {
  let phoneE164: string;
  try {
    phoneE164 = normalizePhoneE164(rawPhone);
  } catch (err) {
    throw new AppError((err as Error).message, 400, 'INVALID_PHONE');
  }

  const phoneHash = hmacSha256(phoneE164);
  const windowStart = new Date(Date.now() - OTP_PHONE_WINDOW_MS);

  const recentCount = await OtpCode.countDocuments({
    phoneHash,
    createdAt: { $gte: windowStart },
  });

  if (recentCount >= OTP_PHONE_MAX_PER_WINDOW) {
    throw new AppError(
      'Too many OTP requests for this phone number. Please try again in 10 minutes.',
      429,
      'OTP_PHONE_RATE_LIMITED',
    );
  }

  const code = generateNumericOtp(6);
  const codeHash = hmacSha256(`${phoneHash}:${code}`);
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  await OtpCode.create({
    phoneHash,
    codeHash,
    expiresAt,
    attempts: 0,
    maxAttempts: OTP_MAX_ATTEMPTS,
  });

  const smsResult = await smsProvider.sendOtp(phoneE164, code);
  return {
    expiresInSeconds: OTP_TTL_MS / 1000,
    ...(smsResult.devCode ? { devCode: smsResult.devCode } : {}),
  };
}

export async function verifyOtpAndIssueTokens(rawPhone: string, code: string) {
  let phoneE164: string;
  try {
    phoneE164 = normalizePhoneE164(rawPhone);
  } catch (err) {
    throw new AppError((err as Error).message, 400, 'INVALID_PHONE');
  }

  const phoneHash = hmacSha256(phoneE164);
  const otpDoc = await OtpCode.findOne({
    phoneHash,
    consumedAt: null,
  }).sort({ createdAt: -1 });

  if (!otpDoc) {
    throw new AppError('No active OTP found for this phone number', 400, 'OTP_NOT_FOUND');
  }

  if (otpDoc.expiresAt.getTime() <= Date.now()) {
    throw new AppError('OTP has expired. Please request a new one.', 400, 'OTP_EXPIRED');
  }

  if (otpDoc.attempts >= otpDoc.maxAttempts) {
    throw new AppError('Maximum OTP verification attempts exceeded', 429, 'OTP_MAX_ATTEMPTS');
  }

  const expectedHash = hmacSha256(`${phoneHash}:${code}`);
  if (otpDoc.codeHash !== expectedHash) {
    otpDoc.attempts += 1;
    await otpDoc.save();
    throw new AppError('Invalid OTP code', 401, 'INVALID_OTP');
  }

  otpDoc.consumedAt = new Date();
  await otpDoc.save();

  let user = await User.findOne({ phoneHash });
  if (!user) {
    user = await User.create({
      phone: encryptField(phoneE164),
      phoneHash,
      role: 'buyer',
      preferredLanguage: 'en',
      preferredCurrency: 'INR',
    });
  } else if (user.deletedAt) {
    throw new AppError('User account has been deactivated', 403, 'USER_INACTIVE');
  }

  const otpVerifiedAt = Date.now();
  const accessToken = signAccessToken(String(user._id), user.role, otpVerifiedAt);
  const rawRefresh = generateOpaqueToken(32);
  const refreshHash = hmacSha256(rawRefresh);
  const familyId = generateOpaqueToken(16);
  const refreshExpiresAt = new Date(
    Date.now() + env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  );

  await RefreshToken.create({
    userId: user._id,
    tokenHash: refreshHash,
    familyId,
    expiresAt: refreshExpiresAt,
  });

  return {
    accessToken,
    refreshToken: rawRefresh,
    expiresInSeconds: 900,
    user: sanitizeUser(user),
  };
}

export async function rotateRefreshToken(rawRefreshToken: string) {
  const tokenHash = hmacSha256(rawRefreshToken);
  const existing = await RefreshToken.findOne({ tokenHash });

  if (!existing) {
    throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }

  if (existing.revokedAt) {
    // Reuse detected: revoke the entire token family
    await RefreshToken.updateMany(
      { familyId: existing.familyId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    throw new AppError('Refresh token has already been used or revoked', 401, 'REFRESH_TOKEN_REUSED');
  }

  if (existing.expiresAt.getTime() <= Date.now()) {
    throw new AppError('Refresh token expired', 401, 'REFRESH_TOKEN_EXPIRED');
  }

  const user = await User.findById(existing.userId);
  if (!user || user.deletedAt) {
    throw new AppError('User account not found or deactivated', 401, 'USER_INACTIVE');
  }

  const newRawRefresh = generateOpaqueToken(32);
  const newRefreshHash = hmacSha256(newRawRefresh);
  const refreshExpiresAt = new Date(
    Date.now() + env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  );

  existing.revokedAt = new Date();
  existing.replacedByHash = newRefreshHash;
  await existing.save();

  await RefreshToken.create({
    userId: user._id,
    tokenHash: newRefreshHash,
    familyId: existing.familyId,
    expiresAt: refreshExpiresAt,
  });

  const accessToken = signAccessToken(String(user._id), user.role);

  return {
    accessToken,
    refreshToken: newRawRefresh,
    expiresInSeconds: 900,
    user: sanitizeUser(user),
  };
}

export async function revokeRefreshToken(rawRefreshToken: string): Promise<void> {
  const tokenHash = hmacSha256(rawRefreshToken);
  const existing = await RefreshToken.findOne({ tokenHash });
  if (existing && !existing.revokedAt) {
    await RefreshToken.updateMany(
      { familyId: existing.familyId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
  }
}
