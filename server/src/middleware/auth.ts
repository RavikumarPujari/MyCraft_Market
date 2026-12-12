import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User, type SupportedLanguage, type UserRole } from '../models';
import { AppError } from './errorHandler';

export interface AuthJwtPayload {
  sub: string;
  role: UserRole;
  otpVerifiedAt?: number;
}

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
  preferredLanguage: SupportedLanguage;
  preferredCurrency: string;
  otpVerifiedAt?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    next(new AppError('Missing or invalid Authorization header', 401, 'UNAUTHORIZED'));
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  let decoded: AuthJwtPayload;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET) as AuthJwtPayload;
  } catch {
    next(new AppError('Invalid or expired access token', 401, 'INVALID_TOKEN'));
    return;
  }

  const user = await User.findById(decoded.sub).select('role preferredLanguage preferredCurrency deletedAt').lean();
  if (!user || user.deletedAt) {
    next(new AppError('User account not found or deactivated', 401, 'USER_INACTIVE'));
    return;
  }

  req.user = {
    id: String(user._id),
    role: user.role,
    preferredLanguage: user.preferredLanguage,
    preferredCurrency: user.preferredCurrency,
    otpVerifiedAt: decoded.otpVerifiedAt,
  };

  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError('Insufficient permissions for this action', 403, 'FORBIDDEN'));
      return;
    }
    next();
  };
}
