import type { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { User } from '../models';
import { artisanProfileInputSchema, createArtisanProfileForUser } from '../services/artisanOnboarding';
import {
  requestOtp,
  revokeRefreshToken,
  rotateRefreshToken,
  sanitizeUser,
  signAccessToken,
  verifyOtpAndIssueTokens,
} from '../services/auth';

export const requestOtpBodySchema = z.object({
  phone: z.string().trim().min(8).max(20),
});

export const verifyOtpBodySchema = z.object({
  phone: z.string().trim().min(8).max(20),
  code: z.string().trim().regex(/^\d{6}$/, 'OTP code must be 6 digits'),
});

export const refreshBodySchema = z.object({
  refreshToken: z.string().trim().min(20),
});

export const logoutBodySchema = z.object({
  refreshToken: z.string().trim().min(20),
});

export const becomeArtisanBodySchema = artisanProfileInputSchema;

export async function sendOtpHandler(req: Request, res: Response): Promise<void> {
  const { phone } = req.body as z.infer<typeof requestOtpBodySchema>;
  const result = await requestOtp(phone);
  res.status(200).json({
    message: 'OTP sent',
    ...result,
  });
}

export async function verifyOtpHandler(req: Request, res: Response): Promise<void> {
  const { phone, code } = req.body as z.infer<typeof verifyOtpBodySchema>;
  const result = await verifyOtpAndIssueTokens(phone, code);
  res.status(200).json(result);
}

export async function refreshHandler(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body as z.infer<typeof refreshBodySchema>;
  const result = await rotateRefreshToken(refreshToken);
  res.status(200).json(result);
}

export async function logoutHandler(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body as z.infer<typeof logoutBodySchema>;
  await revokeRefreshToken(refreshToken);
  res.status(200).json({ message: 'Logged out' });
}

export async function becomeArtisanHandler(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }
  if (!authUser.otpVerifiedAt) {
    throw new AppError(
      'Role upgrade requires a fresh OTP verification session',
      403,
      'OTP_SESSION_REQUIRED',
    );
  }
  if (authUser.role === 'admin') {
    throw new AppError('Admin role cannot be downgraded via become-artisan', 403, 'FORBIDDEN');
  }

  const input = req.body as z.infer<typeof becomeArtisanBodySchema>;
  const artisan = await createArtisanProfileForUser(
    authUser.id,
    input,
    authUser.preferredLanguage,
  );

  const user = await User.findByIdAndUpdate(
    authUser.id,
    { $set: { role: 'artisan' } },
    { new: true },
  );
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  const accessToken = signAccessToken(String(user._id), user.role, authUser.otpVerifiedAt);

  res.status(201).json({
    accessToken,
    user: sanitizeUser(user),
    artisan,
  });
}
