import { Router } from 'express';
import {
  createMyArtisanProfile,
  getMyArtisanProfile,
  getMyDraftProducts,
  updateMyArtisanProfile,
} from '../controllers/artisanMe.controller';
import {
  artisanDetailQuerySchema,
  getArtisanBySlug,
  listArtisans,
  listArtisansQuerySchema,
  slugParamSchema,
} from '../controllers/catalog.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  artisanProfileInputSchema,
  artisanProfileUpdateSchema,
} from '../services/artisanOnboarding';

const router = Router();

// Artisan self-service routes (must come before /:slug)
router.get('/me', requireAuth, requireRole('artisan'), getMyArtisanProfile);
router.post(
  '/me',
  requireAuth,
  requireRole('artisan'),
  validate({ body: artisanProfileInputSchema }),
  createMyArtisanProfile,
);
router.patch(
  '/me',
  requireAuth,
  requireRole('artisan'),
  validate({ body: artisanProfileUpdateSchema }),
  updateMyArtisanProfile,
);
router.get('/me/products', requireAuth, requireRole('artisan'), getMyDraftProducts);

// Public catalog routes
router.get('/', validate({ query: listArtisansQuerySchema }), listArtisans);
router.get(
  '/:slug',
  validate({ params: slugParamSchema, query: artisanDetailQuerySchema }),
  getArtisanBySlug,
);

export default router;
