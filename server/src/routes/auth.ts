import { Router } from 'express';
import {
  becomeArtisanBodySchema,
  becomeArtisanHandler,
  logoutBodySchema,
  logoutHandler,
  refreshBodySchema,
  refreshHandler,
  requestOtpBodySchema,
  sendOtpHandler,
  verifyOtpBodySchema,
  verifyOtpHandler,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { authRateLimiter, otpIpRateLimiter } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';

const router = Router();

router.post('/otp', otpIpRateLimiter, validate({ body: requestOtpBodySchema }), sendOtpHandler);
router.post('/verify', authRateLimiter, validate({ body: verifyOtpBodySchema }), verifyOtpHandler);
router.post('/refresh', authRateLimiter, validate({ body: refreshBodySchema }), refreshHandler);
router.post('/logout', validate({ body: logoutBodySchema }), logoutHandler);
router.post(
  '/become-artisan',
  requireAuth,
  validate({ body: becomeArtisanBodySchema }),
  becomeArtisanHandler,
);

export default router;
